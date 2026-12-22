package com.krishivision;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void seededCropsAndDiseasesAreAccessible() throws Exception {
        mockMvc.perform(get("/api/crops"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(10))
                .andExpect(jsonPath("$[0].name").value("Banana"));

        mockMvc.perform(get("/api/diseases"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(23));
    }

    @Test
    void assistantAnswersEnglishAndMalayalamQueries() throws Exception {
        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Why are my banana leaves turning yellow?\",\"language\":\"en\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.foundRelevantKnowledge").value(true))
                .andExpect(jsonPath("$.language").value("en"));

        mockMvc.perform(post("/api/assistant/chat")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"എന്റെ കുരുമുളക് ചെടിയുടെ ഇലയിൽ പാടുകൾ കാണുന്നു.\",\"language\":\"ml\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.foundRelevantKnowledge").value(true))
                .andExpect(jsonPath("$.language").value("ml"));
    }

    @Test
    void symptomCheckerMatchesBananaDiseases() throws Exception {
        mockMvc.perform(get("/api/symptom-checker/options/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").isNumber());

        mockMvc.perform(post("/api/symptom-checker/evaluate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"cropId\":1,\"symptoms\":[\"yellow streaks\",\"brown spots\",\"yellow halo\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].disease.name").value("Sigatoka Leaf Spot"));
    }

    @Test
    void adminDashboardIsProtectedAndAccessibleWithAdminJwt() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
                .andExpect(status().isForbidden());

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@krishivision.local\",\"password\":\"Admin@123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andReturn();

        Map<?, ?> body = objectMapper.readValue(loginResult.getResponse().getContentAsString(), Map.class);
        String token = String.valueOf(body.get("token"));

        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalCrops").value(10))
                .andExpect(jsonPath("$.totalDiseases").value(23));
    }

    @Test
    void cropSuitabilityAdvisorAndPineappleLifecycleWork() throws Exception {
        mockMvc.perform(post("/api/advisor/crop-suitability")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"ph\":5.2,\"temperatureC\":27,\"rainfallMm\":2200,\"humidityPct\":75,\"soilType\":\"Laterite\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recommendations[0].cropName").value("Pineapple"));

        mockMvc.perform(post("/api/lifecycle/preview")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"templateKey\":\"pineapple\",\"plantingDate\":\"2026-12-22\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.template.durationMonths").value(36))
                .andExpect(jsonPath("$.tasks.length()").value(15));
    }
}

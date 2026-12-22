package com.krishivision.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final RestClient aiServiceRestClient;
    private final String activeProfile;

    public HealthController(
            RestClient aiServiceRestClient,
            @Value("${spring.profiles.active:dev}") String activeProfile
    ) {
        this.aiServiceRestClient = aiServiceRestClient;
        this.activeProfile = activeProfile;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("service", "krishivision-backend");
        response.put("status", "UP");
        response.put("profile", activeProfile);
        response.put("timestamp", Instant.now().toString());
        response.put("aiService", checkAiService());
        return ResponseEntity.ok(response);
    }

    private Map<String, Object> checkAiService() {
        Map<String, Object> aiStatus = new LinkedHashMap<>();
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> body = aiServiceRestClient.get()
                    .uri("/ai/health")
                    .retrieve()
                    .body(Map.class);
            aiStatus.put("reachable", true);
            aiStatus.put("details", body);
        } catch (Exception ex) {
            aiStatus.put("reachable", false);
            aiStatus.put("message", "AI service is not currently reachable");
        }
        return aiStatus;
    }
}

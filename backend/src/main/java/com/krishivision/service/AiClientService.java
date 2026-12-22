package com.krishivision.service;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestClient;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Communicates with the internal Python FastAPI AI prediction service.
 * Translates MODEL_NOT_TRAINED (503) or unreachable errors honestly without faking predictions.
 */
@Service
public class AiClientService {

    private final RestClient aiServiceRestClient;

    public AiClientService(RestClient aiServiceRestClient) {
        this.aiServiceRestClient = aiServiceRestClient;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> predict(byte[] imageBytes, String filename, String contentType, String cropName) {
        try {
            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            ByteArrayResource fileResource = new ByteArrayResource(imageBytes) {
                @Override
                public String getFilename() {
                    return filename != null ? filename : "upload.jpg";
                }
            };
            body.add("image", fileResource);
            if (cropName != null && !cropName.isBlank()) {
                body.add("crop", cropName);
            }

            Map<String, Object> response = aiServiceRestClient.post()
                    .uri("/ai/predict")
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            return response != null ? response : fallback("FAILED", "Empty response from AI service.");
        } catch (HttpServerErrorException.ServiceUnavailable ex) {
            return fallback(
                    "MODEL_NOT_TRAINED",
                    "Image saved to your scan history. The EfficientNet-B0 AI model has not been trained yet (Phase 3), so no automated disease prediction was made. Use the Symptom Checker and Disease Encyclopedia meanwhile."
            );
        } catch (HttpClientErrorException ex) {
            return fallback(
                    "FAILED",
                    "AI service rejected the image: " + ex.getResponseBodyAsString()
            );
        } catch (Exception ex) {
            return fallback(
                    "MODEL_NOT_TRAINED",
                    "Image saved to your scan history. The AI prediction service is currently unavailable or awaiting Phase 3 model training. Please use the Symptom Checker and Disease Guide."
            );
        }
    }

    private Map<String, Object> fallback(String status, String message) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("status", status);
        map.put("isUncertain", true);
        map.put("severity", "Severity assessment unavailable");
        map.put("modelVersion", "untrained-phase1");
        map.put("message", message);
        return map;
    }
}

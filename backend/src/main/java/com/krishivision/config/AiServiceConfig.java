package com.krishivision.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/**
 * HTTP client configuration for communicating internally with the Python FastAPI AI service.
 */
@Configuration
public class AiServiceConfig {

    @Value("${app.ai-service.base-url:http://127.0.0.1:8000}")
    private String aiServiceBaseUrl;

    @Value("${app.ai-service.api-key:change-me-local-dev-key}")
    private String aiServiceApiKey;

    @Bean
    public RestClient aiServiceRestClient() {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(3));
        requestFactory.setReadTimeout(Duration.ofSeconds(30));

        return RestClient.builder()
                .baseUrl(aiServiceBaseUrl)
                .requestFactory(requestFactory)
                .defaultHeader("X-API-Key", aiServiceApiKey)
                .build();
    }
}


package com.retrievalx.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Service
public class EmbeddingService {

    private final RestClient restClient;

    public EmbeddingService(
            @Value("${ollama.base-url:http://localhost:11434}")
            String baseUrl) {

        this.restClient = RestClient.create(baseUrl);
    }

    public List<Double> generateEmbedding(String text) {

        Map<String, Object> request = Map.of(
                "model", "nomic-embed-text",
                "input", text
        );

        EmbeddingResponse response = restClient.post()
                .uri("/api/embed")
                .body(request)
                .retrieve()
                .body(EmbeddingResponse.class);

        if (response == null
                || response.embeddings() == null
                || response.embeddings().isEmpty()) {

            throw new IllegalStateException(
                    "Ollama returned no embeddings"
            );
        }

        return response.embeddings().get(0);
    }

    private record EmbeddingResponse(
            List<List<Double>> embeddings
    ) {}
}

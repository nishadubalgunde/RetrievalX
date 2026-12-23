
package com.retrievalx.backend.service;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class GenerationService {

    private static final Logger log =
            LoggerFactory.getLogger(GenerationService.class);

    private final RestClient restClient;

    public GenerationService(
            @Value("${ollama.base-url:http://localhost:11434}")
            String baseUrl) {

        this.restClient = RestClient.create(baseUrl);
    }

    public String generateAnswer(String prompt) {

        long startTime = System.nanoTime();

        Map<String, Object> request = Map.of(
                "model", "qwen2.5:3b",
                "prompt", prompt,
                "stream", false
        );

        GenerationResponse response = restClient.post()
                .uri("/api/generate")
                .body(request)
                .retrieve()
                .body(GenerationResponse.class);

        long totalTimeMs =
                (System.nanoTime() - startTime) / 1_000_000;

        if (response == null || response.response() == null) {
            throw new IllegalStateException(
                    "Ollama returned no generated answer"
            );
        }

        log.info(
                "LLM Generation | Model: qwen2.5:3b | HTTP Total: {} ms",
                totalTimeMs
        );

        log.info(
                "Ollama Metrics | Model Load: {} ms | Prompt Evaluation: {} ms | Token Generation: {} ms",
                toMillis(response.loadDuration()),
                toMillis(response.promptEvalDuration()),
                toMillis(response.evalDuration())
        );

        log.info(
                "Ollama Token Metrics | Prompt Tokens: {} | Generated Tokens: {} | Generation Speed: {} tokens/sec",
                response.promptEvalCount(),
                response.evalCount(),
                calculateTokensPerSecond(
                        response.evalCount(),
                        response.evalDuration()
                )
        );

        return response.response();
    }

    private long toMillis(Long nanoseconds) {
        return nanoseconds == null ? -1 : nanoseconds / 1_000_000;
    }

    private double calculateTokensPerSecond(
            Long tokenCount,
            Long durationNanos) {

        if (tokenCount == null ||
                durationNanos == null ||
                durationNanos <= 0) {
            return 0.0;
        }

        return Math.round(
                (tokenCount * 1_000_000_000.0 / durationNanos) * 100.0
        ) / 100.0;
    }

    private record GenerationResponse(

            String response,

            @JsonProperty("total_duration")
            Long totalDuration,

            @JsonProperty("load_duration")
            Long loadDuration,

            @JsonProperty("prompt_eval_count")
            Long promptEvalCount,

            @JsonProperty("prompt_eval_duration")
            Long promptEvalDuration,

            @JsonProperty("eval_count")
            Long evalCount,

            @JsonProperty("eval_duration")
            Long evalDuration

    ) {}
}

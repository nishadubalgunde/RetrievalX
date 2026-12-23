
package com.retrievalx.backend.controller;

import com.retrievalx.backend.service.GenerationService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/generation")
public class GenerationTestController {

    private final GenerationService generationService;

    public GenerationTestController(GenerationService generationService) {
        this.generationService = generationService;
    }

    @PostMapping("/test")
    public Map<String, String> testGeneration(
            @RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (prompt == null || prompt.isBlank()) {
            throw new IllegalArgumentException("Prompt cannot be empty");
        }

        String answer = generationService.generateAnswer(prompt);

        return Map.of("answer", answer);
    }
}

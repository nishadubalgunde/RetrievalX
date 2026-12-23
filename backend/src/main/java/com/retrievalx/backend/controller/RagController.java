
package com.retrievalx.backend.controller;

import com.retrievalx.backend.dto.RagRequest;
import com.retrievalx.backend.dto.RagResponse;
import com.retrievalx.backend.service.RagService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rag")
public class RagController {

    private final RagService ragService;

    public RagController(RagService ragService) {
        this.ragService = ragService;
    }

    @PostMapping("/ask")
    public RagResponse ask(@RequestBody RagRequest request) {

        String question = request.question();

        if (question == null || question.isBlank()) {
            throw new IllegalArgumentException(
                    "Question cannot be empty");
        }

        return ragService.ask(
                question,
                request.documentIds()
        );
    }
}

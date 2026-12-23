package com.retrievalx.backend.dto;

import java.util.List;
import java.util.UUID;

public record RagRequest(
        String question,
        List<UUID> documentIds
) {
}
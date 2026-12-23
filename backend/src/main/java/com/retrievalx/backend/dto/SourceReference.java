
package com.retrievalx.backend.dto;

import java.util.UUID;

public record SourceReference(
        UUID documentId,
        String filename,
        Integer chunkIndex,
        String excerpt
) {
}

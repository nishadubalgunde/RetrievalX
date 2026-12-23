
package com.retrievalx.backend.controller;

import com.retrievalx.backend.entity.DocumentChunk;
import com.retrievalx.backend.service.SemanticSearchService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final SemanticSearchService searchService;

    public SearchController(SemanticSearchService searchService) {
        this.searchService = searchService;
    }

    @PostMapping
    public List<SearchResult> search(
            @RequestBody SearchRequest request) {

        if (request.query() == null || request.query().isBlank()) {
            throw new IllegalArgumentException(
                    "Search query cannot be empty"
            );
        }

        int topK = request.topK() == null ? 3 : request.topK();

        if (topK < 1 || topK > 20) {
            throw new IllegalArgumentException(
                    "topK must be between 1 and 20"
            );
        }

        List<DocumentChunk> chunks =
                searchService.search(request.query(), topK);

        return chunks.stream()
                .map(chunk -> new SearchResult(
                        chunk.getId(),
                        chunk.getChunkIndex(),
                        chunk.getContent()
                ))
                .toList();
    }

    public record SearchRequest(String query, Integer topK) {}

    public record SearchResult(
            UUID id,
            Integer chunkIndex,
            String content
    ) {}
}

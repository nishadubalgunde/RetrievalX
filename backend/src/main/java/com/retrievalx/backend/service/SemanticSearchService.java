
package com.retrievalx.backend.service;

import com.retrievalx.backend.entity.DocumentChunk;
import com.retrievalx.backend.repository.DocumentChunkRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class SemanticSearchService {

    private static final Logger log =
            LoggerFactory.getLogger(SemanticSearchService.class);

    private final DocumentChunkRepository chunkRepository;
    private final EmbeddingService embeddingService;

    public SemanticSearchService(
            DocumentChunkRepository chunkRepository,
            EmbeddingService embeddingService) {

        this.chunkRepository = chunkRepository;
        this.embeddingService = embeddingService;
    }

    public List<DocumentChunk> search(String query, int topK) {
        return search(query, topK, null);
    }

    public List<DocumentChunk> search(
            String query,
            int topK,
            List<UUID> documentIds) {

        long totalStart = System.nanoTime();

        if (topK <= 0 || (documentIds != null && documentIds.isEmpty())) {
            return List.of();
        }

        // 1. Generate query embedding
        long embeddingStart = System.nanoTime();

        List<Double> queryEmbedding =
                embeddingService.generateEmbedding(query);

        long embeddingTime =
                (System.nanoTime() - embeddingStart) / 1_000_000;

        // 2. Fetch chunks
        long fetchStart = System.nanoTime();

        List<DocumentChunk> chunks;

        if (documentIds == null) {
            chunks = chunkRepository.findAll();
        } else {
            chunks = chunkRepository.findByDocumentIds(documentIds);
        }

        long fetchTime =
                (System.nanoTime() - fetchStart) / 1_000_000;

        // 3. Calculate similarity and group chunks by document
        long rankingStart = System.nanoTime();

        Map<UUID, List<ScoredChunk>> chunksByDocument =
                new LinkedHashMap<>();

        for (DocumentChunk chunk : chunks) {

            if (chunk.getEmbedding() == null) {
                continue;
            }

            List<Double> storedEmbedding =
                    parseEmbedding(chunk.getEmbedding());

            double similarity = cosineSimilarity(
                    queryEmbedding,
                    storedEmbedding
            );

            UUID documentId = chunk.getDocument().getId();

            chunksByDocument
                    .computeIfAbsent(
                            documentId,
                            id -> new ArrayList<>()
                    )
                    .add(new ScoredChunk(chunk, similarity));
        }

        // 4. Retrieve top K chunks separately for each document
        List<DocumentChunk> results = new ArrayList<>();

        for (List<ScoredChunk> documentChunks :
                chunksByDocument.values()) {

            documentChunks.sort(
                    (a, b) -> Double.compare(
                            b.similarity(),
                            a.similarity()
                    )
            );

            documentChunks.stream()
                    .limit(topK)
                    .map(ScoredChunk::chunk)
                    .forEach(results::add);
        }

        long rankingTime =
                (System.nanoTime() - rankingStart) / 1_000_000;

        long totalTime =
                (System.nanoTime() - totalStart) / 1_000_000;

        // 5. Log retrieval metrics
        log.info(
                "RAG Retrieval | Embedding: {} ms | DB Fetch: {} ms | " +
                        "Ranking: {} ms | Total: {} ms | Chunks: {} | Results: {}",
                embeddingTime,
                fetchTime,
                rankingTime,
                totalTime,
                chunks.size(),
                results.size()
        );

        return results;
    }

    // Stores a chunk together with its similarity score
    private record ScoredChunk(
            DocumentChunk chunk,
            double similarity
    ) {
    }

    // 6. Convert stored embedding string into a list of numbers
    private List<Double> parseEmbedding(String embedding) {

        String cleaned = embedding
                .replace("[", "")
                .replace("]", "")
                .trim();

        return Arrays.stream(cleaned.split(","))
                .map(String::trim)
                .map(Double::parseDouble)
                .toList();
    }

    // 7. Calculate cosine similarity
    private double cosineSimilarity(
            List<Double> vectorA,
            List<Double> vectorB) {

        if (vectorA.size() != vectorB.size()) {
            throw new IllegalArgumentException(
                    "Embedding dimensions do not match"
            );
        }

        double dotProduct = 0;
        double magnitudeA = 0;
        double magnitudeB = 0;

        for (int i = 0; i < vectorA.size(); i++) {

            dotProduct += vectorA.get(i) * vectorB.get(i);

            magnitudeA += Math.pow(vectorA.get(i), 2);

            magnitudeB += Math.pow(vectorB.get(i), 2);
        }

        if (magnitudeA == 0 || magnitudeB == 0) {
            return 0;
        }

        return dotProduct /
                (Math.sqrt(magnitudeA) * Math.sqrt(magnitudeB));
    }
}

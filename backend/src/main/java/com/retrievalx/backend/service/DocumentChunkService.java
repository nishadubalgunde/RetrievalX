
package com.retrievalx.backend.service;

import com.retrievalx.backend.entity.Document;
import com.retrievalx.backend.entity.DocumentChunk;
import com.retrievalx.backend.repository.DocumentChunkRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class DocumentChunkService {

    private static final int CHUNK_SIZE = 500;
    private static final int OVERLAP = 100;
    private static final int MIN_CHUNK_SIZE = 350;

    private final DocumentChunkRepository chunkRepository;
    private final EmbeddingService embeddingService;

    public DocumentChunkService(
            DocumentChunkRepository chunkRepository,
            EmbeddingService embeddingService) {

        this.chunkRepository = chunkRepository;
        this.embeddingService = embeddingService;
    }

    public void createChunks(Document document) {

        String text = document.getExtractedText();

        if (text == null || text.isBlank()) {
            return;
        }

        List<DocumentChunk> chunks = new ArrayList<>();

        int start = 0;
        int index = 0;

        while (start < text.length()) {

            int end = findChunkEnd(text, start);

            String chunkContent = text.substring(start, end).trim();

            if (!chunkContent.isBlank()) {

                DocumentChunk chunk = new DocumentChunk();

                chunk.setDocument(document);
                chunk.setChunkIndex(index++);
                chunk.setContent(chunkContent);

                List<Double> vector =
                        embeddingService.generateEmbedding(chunkContent);

                chunk.setEmbedding(vector.toString());

                chunks.add(chunk);
            }

            if (end >= text.length()) {
                break;
            }

            start = findNextChunkStart(text, end);
        }

        chunkRepository.saveAll(chunks);
    }

    private int findChunkEnd(String text, int start) {

        int targetEnd = Math.min(
                start + CHUNK_SIZE,
                text.length()
        );

        if (targetEnd == text.length()) {
            return targetEnd;
        }

        int minimumEnd = Math.min(
                start + MIN_CHUNK_SIZE,
                text.length()
        );

        int newline = text.lastIndexOf('\n', targetEnd);

        if (newline >= minimumEnd) {
            return newline;
        }

        int space = text.lastIndexOf(' ', targetEnd);

        if (space >= minimumEnd) {
            return space;
        }

        // If no suitable boundary exists, use the next space.
        int nextSpace = text.indexOf(' ', targetEnd);

        if (nextSpace != -1) {
            return nextSpace;
        }

        return text.length();
    }

    private int findNextChunkStart(String text, int end) {

        int targetStart = Math.max(
                0,
                end - OVERLAP
        );

        // Avoid beginning inside a word.
        int nextSpace = text.indexOf(' ', targetStart);

        if (nextSpace == -1 || nextSpace >= end) {
            return end;
        }

        return nextSpace + 1;
    }
}

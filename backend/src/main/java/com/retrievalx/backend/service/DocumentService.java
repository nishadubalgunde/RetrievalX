package com.retrievalx.backend.service;

import com.retrievalx.backend.entity.Document;
import com.retrievalx.backend.repository.DocumentRepository;
import com.retrievalx.backend.repository.DocumentChunkRepository;
import com.retrievalx.backend.util.PdfTextExtractor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final DocumentChunkRepository documentChunkRepository;
    private final PdfTextExtractor pdfTextExtractor = new PdfTextExtractor();
    private final DocumentChunkService documentChunkService;

    private final Path uploadDirectory = Paths.get("uploads");

    public DocumentService(
            DocumentRepository documentRepository,
            DocumentChunkRepository documentChunkRepository,
            DocumentChunkService documentChunkService) {

        this.documentRepository = documentRepository;
        this.documentChunkRepository = documentChunkRepository;
        this.documentChunkService = documentChunkService;
    }

    public List<Document> getAllDocuments() {
        return documentRepository.findAll();
    }

    public Document uploadDocument(MultipartFile file) {
        Document document = new Document();

        document.setFilename(file.getOriginalFilename());
        document.setContentType(file.getContentType());
        document.setFileSize(file.getSize());
        document.setStatus("UPLOADED");

        try {
            Files.createDirectories(uploadDirectory);

            String storedFilename =
                    UUID.randomUUID() + "_" + file.getOriginalFilename();

            Path filePath = uploadDirectory.resolve(storedFilename);

            Files.copy(file.getInputStream(), filePath);

            document.setStoragePath(filePath.toString());

            document.setExtractedText(
                    pdfTextExtractor.extractText(filePath.toString())
            );

        } catch (IOException e) {
            throw new RuntimeException("Failed to store document", e);
        }

        Document savedDocument = documentRepository.save(document);

        documentChunkService.createChunks(savedDocument);

        return savedDocument;
    }

    @Transactional
    public void deleteDocument(UUID documentId) {

        Document document = documentRepository.findById(documentId)
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        String storagePath = document.getStoragePath();

        // Delete associated chunks and embeddings
        documentChunkRepository.deleteByDocumentId(documentId);

        // Delete the PDF file safely
        if (storagePath != null && !storagePath.isBlank()) {
            try {
                Path uploadRoot = uploadDirectory.toAbsolutePath().normalize();
                Path filePath = Paths.get(storagePath)
                        .toAbsolutePath()
                        .normalize();

                if (!filePath.startsWith(uploadRoot)) {
                    throw new IllegalStateException(
                            "Invalid document storage path"
                    );
                }

                Files.deleteIfExists(filePath);

            } catch (IOException e) {
                throw new RuntimeException(
                        "Failed to delete PDF file", e
                );
            }
        }

        // Delete document record
        documentRepository.delete(document);
    }
}

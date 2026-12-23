
package com.retrievalx.backend.repository;

import com.retrievalx.backend.entity.DocumentChunk;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface DocumentChunkRepository
        extends JpaRepository<DocumentChunk, UUID> {

    @Override
    @EntityGraph(attributePaths = "document")
    List<DocumentChunk> findAll();

    // Delete all chunks belonging to a document
    @Modifying
    @Query("DELETE FROM DocumentChunk c WHERE c.document.id = :documentId")
    void deleteByDocumentId(@Param("documentId") UUID documentId);

    // Fetch chunks belonging only to selected documents
    @EntityGraph(attributePaths = "document")
    @Query("SELECT c FROM DocumentChunk c WHERE c.document.id IN :documentIds")
    List<DocumentChunk> findByDocumentIds(
            @Param("documentIds") List<UUID> documentIds
    );
}

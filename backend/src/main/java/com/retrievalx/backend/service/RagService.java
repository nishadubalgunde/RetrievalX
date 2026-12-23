
package com.retrievalx.backend.service;

import com.retrievalx.backend.dto.RagResponse;
import com.retrievalx.backend.dto.SourceReference;
import com.retrievalx.backend.entity.DocumentChunk;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class RagService {

    private final SemanticSearchService semanticSearchService;
    private final GenerationService generationService;

    public RagService(
            SemanticSearchService semanticSearchService,
            GenerationService generationService) {

        this.semanticSearchService = semanticSearchService;
        this.generationService = generationService;
    }

    public RagResponse ask(String question) {
        return ask(question, null);
    }

    public RagResponse ask(
            String question,
            List<UUID> documentIds) {

        // 1. Retrieve relevant chunks (up to 10 per document)
        List<DocumentChunk> chunks =
                semanticSearchService.search(
                        question, 10, documentIds
                );

        if (chunks == null || chunks.isEmpty()) {
            return new RagResponse(
                    "I couldn't find relevant information in your documents.",
                    List.of()
            );
        }

        // 2. Group chunks by document
        Map<UUID, List<DocumentChunk>> groupedChunks =
                new LinkedHashMap<>();

        for (DocumentChunk chunk : chunks) {

            UUID documentId = chunk.getDocument().getId();

            groupedChunks
                    .computeIfAbsent(
                            documentId,
                            id -> new ArrayList<>()
                    )
                    .add(chunk);
        }

        // Sort chunks in their original document order
        for (List<DocumentChunk> documentChunks :
                groupedChunks.values()) {

            documentChunks.sort(
                    Comparator.comparingInt(
                            DocumentChunk::getChunkIndex
                    )
            );
        }

        // 3. Identify exact extraction questions
        String normalizedQuestion =
                question.toLowerCase(Locale.ROOT);

        boolean asksLanguages =
                normalizedQuestion.contains("programming language")
                        || normalizedQuestion.contains("languages");

        boolean asksProjects =
                normalizedQuestion.contains("project");

        boolean exactExtractionQuestion =
                asksLanguages || asksProjects;

        String answer;

        if (exactExtractionQuestion) {

            // 4. Extract information separately for each document
            answer = extractExactInformation(
                    groupedChunks,
                    asksLanguages,
                    asksProjects
            );

        } else {

            // 5. Use LLM for normal questions and explanations
            String context = buildDocumentContext(groupedChunks);

            String prompt = """
                    You are RetrievalX, a precise document question-answering assistant.

                    STRICT RULES:

                    1. Use only the provided document context.
                    2. Treat every document independently.
                    3. Never transfer information between documents.
                    4. Use the exact filename as the document heading.
                    5. Do not invent information.
                    6. If information is unavailable, say so clearly.
                    7. Keep the answer factual and well-structured.

                    DOCUMENT CONTEXT:

                    %s

                    USER QUESTION:

                    %s

                    ANSWER:
                    """.formatted(context, question);

            answer = generationService.generateAnswer(prompt);
        }

        // 6. Build source references
        List<SourceReference> sources = chunks.stream()
                .map(chunk -> new SourceReference(
                        chunk.getDocument().getId(),
                        chunk.getDocument().getFilename(),
                        chunk.getChunkIndex(),
                        chunk.getContent()
                ))
                .toList();

        return new RagResponse(answer, sources);
    }

    // Builds separate context sections for normal LLM questions
    private String buildDocumentContext(
            Map<UUID, List<DocumentChunk>> groupedChunks) {

        StringBuilder context = new StringBuilder();

        for (List<DocumentChunk> documentChunks :
                groupedChunks.values()) {

            String filename =
                    documentChunks.get(0)
                            .getDocument()
                            .getFilename();

            context.append("\nDOCUMENT: ")
                    .append(filename)
                    .append("\n");

            for (DocumentChunk chunk : documentChunks) {

                context.append("\nCHUNK INDEX: ")
                        .append(chunk.getChunkIndex())
                        .append("\nCONTENT:\n")
                        .append(chunk.getContent())
                        .append("\n");
            }
        }

        return context.toString();
    }

    // Extracts exact information separately for each document
    private String extractExactInformation(
            Map<UUID, List<DocumentChunk>> groupedChunks,
            boolean asksLanguages,
            boolean asksProjects) {

        StringBuilder answer = new StringBuilder();

        for (List<DocumentChunk> documentChunks :
                groupedChunks.values()) {

            String filename =
                    documentChunks.get(0)
                            .getDocument()
                            .getFilename();

            StringBuilder documentText = new StringBuilder();

            for (DocumentChunk chunk : documentChunks) {
                documentText.append(chunk.getContent())
                        .append("\n");
            }

            String content = documentText.toString();

            answer.append("\n")
                    .append(filename)
                    .append(":\n");

            if (asksLanguages) {

                Set<String> languages =
                        extractProgrammingLanguages(content);

                answer.append("Programming Languages: ")
                        .append(formatResult(languages))
                        .append("\n");
            }

            if (asksProjects) {

                Set<String> projects =
                        extractProjectNames(content);

                answer.append("Projects: ")
                        .append(formatResult(projects))
                        .append("\n");
            }
        }

        return answer.toString().trim();
    }

    // Supports both "Programming:" and "Programming Languages:"
    private Set<String> extractProgrammingLanguages(String content) {

        Set<String> languages = new LinkedHashSet<>();

        Pattern pattern = Pattern.compile(
                "(?im)^\\s*Programming(?:\\s+Languages)?\\s*:\\s*([^\\r\\n]+)"
        );

        Matcher matcher = pattern.matcher(content);

        while (matcher.find()) {

            String value = matcher.group(1);

            for (String language : value.split(",")) {

                String cleaned = language.trim();

                if (!cleaned.isEmpty()) {
                    languages.add(cleaned);
                }
            }
        }

        return languages;
    }

    // Extracts project headings only within a Projects section
    private Set<String> extractProjectNames(String content) {

        Set<String> projects = new LinkedHashSet<>();

        boolean insideProjectsSection = false;

        Pattern projectPattern = Pattern.compile(
                "^\\s*(?:[•*\\-]\\s*)?([A-Za-z][A-Za-z0-9 ._&()\\-]{1,70}?)\\s*\\|\\s*.+$"
        );

        Pattern sectionHeadingPattern = Pattern.compile(
                "^\\s*(?:[•*\\-]\\s*)?([A-Za-z][A-Za-z &/]+?)\\s*:?\\s*$"
        );

        String[] lines = content.split("\\R");

        for (String line : lines) {

            String cleaned = line.trim();

            if (cleaned.isEmpty()) {
                continue;
            }

            Matcher headingMatcher =
                    sectionHeadingPattern.matcher(cleaned);

            if (headingMatcher.matches()) {

                String heading = headingMatcher.group(1)
                        .trim()
                        .toLowerCase(Locale.ROOT);

                if (heading.equals("projects")
                        || heading.equals("project")) {

                    insideProjectsSection = true;
                    continue;
                }

                if (isEndOfProjectsSection(heading)) {
                    insideProjectsSection = false;
                    continue;
                }
            }

            if (!insideProjectsSection) {
                continue;
            }

            Matcher projectMatcher =
                    projectPattern.matcher(cleaned);

            if (projectMatcher.matches()) {

                String projectName =
                        projectMatcher.group(1).trim();

                if (!projectName.isEmpty()) {
                    projects.add(projectName);
                }
            }
        }

        return projects;
    }

    // Detects headings that mark the end of the Projects section
    private boolean isEndOfProjectsSection(String heading) {

        return switch (heading) {
            case "experience",
                 "work experience",
                 "education",
                 "skills",
                 "technical skills",
                 "achievements",
                 "certifications",
                 "relevant coursework",
                 "profile links",
                 "summary",
                 "professional summary",
                 "contact",
                 "interests" -> true;

            default -> false;
        };
    }

    private String formatResult(Set<String> values) {

        if (values.isEmpty()) {
            return "Not found in retrieved context";
        }

        return String.join(", ", values);
    }
}

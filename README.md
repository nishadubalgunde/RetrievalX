

# RetrievalX — AI-Powered Document Q&A System

RetrievalX is a Retrieval-Augmented Generation (RAG) application built with Java and Spring Boot. It allows users to upload PDF documents, process their contents, and ask natural-language questions based on the uploaded information.

The application extracts PDF text, divides it into smaller chunks, generates embeddings using Ollama, stores document data in PostgreSQL, and retrieves relevant content using cosine similarity to generate context-aware answers.

## Features Implemented

- **PDF Document Upload:** Upload PDF files through Spring Boot REST APIs.
- **PDF Text Extraction:** Extract document content using Apache PDFBox.
- **Text Chunking:** Divide extracted text into 500-character chunks with 100-character overlap.
- **Embedding Generation:** Generate text embeddings using Ollama's `nomic-embed-text` model.
- **PostgreSQL Storage:** Store document metadata, extracted text, chunks, and embedding representations.
- **Semantic Search:** Calculate cosine similarity in Java to identify the top three relevant document chunks.
- **AI Response Generation:** Use Ollama's `qwen2.5:3b` model to generate answers using retrieved document context.
- **Document Management:** Retrieve uploaded documents and support document deletion through backend APIs.
- **React Frontend:** Provide document upload, document library, and question-answering interfaces.

## Technology Stack

| Category | Technologies |
|---|---|
| Language | Java 17 |
| Backend | Spring Boot |
| Frontend | React.js, Vite |
| Database | PostgreSQL |
| PDF Processing | Apache PDFBox 3.0.6 |
| Embedding Model | Ollama – nomic-embed-text |
| LLM | Ollama – qwen2.5:3b |
| API Communication | REST APIs |
| Build Tool | Maven |
| Containerization | Docker, Docker Compose |
| Database Container | pgvector PostgreSQL image |

## System Architecture

```text
                  User
                   |
                   v
             React Frontend
                   |
                   v
           Spring Boot Backend
                   |
             PDF Upload API
                   |
                   v
            Apache PDFBox
             Text Extraction
                   |
                   v
              Text Chunking
          (500 characters / 100 overlap)
                   |
                   v
            Ollama Embeddings
            (nomic-embed-text)
                   |
                   v
               PostgreSQL
          Documents + Document Chunks
                   |
                   v
              User Question
                   |
                   v
            Query Embedding
                   |
                   v
             Semantic Search
            (Cosine Similarity)
                   |
                   v
          Top 3 Relevant Chunks
                   |
                   v
             Ollama LLM
              (qwen2.5:3b)
                   |
                   v
          Context-Aware Response
                   |
                   v
              React Frontend
```

## RAG Pipeline

### 1. Document Upload and Extraction

- Users upload PDF documents through the document upload API.
- Apache PDFBox extracts text from the uploaded PDF.
- Document metadata and extracted content are maintained by the backend.

### 2. Text Chunking

- Extracted text is divided into smaller chunks.
- Chunk size: 500 characters.
- Chunk overlap: 100 characters.
- Minimum chunk size: 350 characters.

The overlap helps preserve context between consecutive chunks.

### 3. Embedding Generation

- The `nomic-embed-text` model generates numerical embeddings for document chunks.
- Embeddings are stored as text representations in PostgreSQL.

### 4. Semantic Retrieval

- The user's question is converted into an embedding.
- The backend retrieves stored document chunks and compares their embeddings.
- Cosine similarity is calculated in Java.
- The three most relevant chunks are selected as context.

### 5. Response Generation

- Retrieved chunks and the user's question are passed to the `qwen2.5:3b` model.
- The model generates an answer using the retrieved document content.
- The backend returns the answer and source information through the RAG API.

## Database Design

RetrievalX uses PostgreSQL with two main entities.

### Documents

Stores document-level information.

| Field | Description |
|---|---|
| id | Unique document UUID |
| filename | Uploaded document name |
| contentType | Document content type |
| fileSize | Uploaded file size |
| storagePath | File storage location |
| extractedText | Extracted PDF content |
| status | Document processing status |
| createdAt | Document creation timestamp |

### Document Chunks

Stores individual document chunks and their embeddings.

| Field | Description |
|---|---|
| id | Unique chunk UUID |
| document | Associated document |
| chunkIndex | Position of the chunk |
| content | Extracted chunk content |
| embedding | Stored embedding representation |
| createdAt | Chunk creation timestamp |

Each document can contain multiple document chunks.

## Backend Components

The Spring Boot backend is organized into separate layers:

- **Controllers:** Handle document, search, RAG, and generation-test requests.
- **Services:** Implement document processing, chunking, embedding generation, semantic search, and response generation.
- **Entities:** Represent documents and document chunks.
- **Repositories:** Handle PostgreSQL data access.
- **DTOs:** Structure request and response data.
- **Utilities:** Include PDF text extraction functionality.

## API Endpoints

| HTTP Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/documents/upload` | Upload a PDF |
| GET | `/api/documents` | Retrieve uploaded documents |
| DELETE | `/api/documents/{id}` | Delete a document |
| POST | `/api/rag/ask` | Ask questions about document content |

### Example: Ask a Question

**Request**

```http
POST /api/rag/ask
Content-Type: application/json
```

```json
{
  "question": "Explain the main concepts in this document."
}
```

The RAG service also supports an optional `documentIds` field to restrict the question to selected documents.

## Project Structure

```text
RetrievalX/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/retrievalx/backend/
│   │   │   │   ├── config/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── entity/
│   │   │   │   ├── repository/
│   │   │   │   ├── service/
│   │   │   │   └── util/
│   │   │   └── resources/
│   │   │       └── application.yaml
│   │   └── test/
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml
├── .env.example
└── README.md
```

## Running Locally

### Prerequisites

- Java 17
- Maven
- Node.js and npm
- Docker Desktop
- Ollama

### 1. Clone the Repository

```bash
git clone https://github.com/nishadubalgunde/RetrievalX.git
cd RetrievalX
```

### 2. Configure Environment Variables

Create your local `.env` file using the example configuration:

```powershell
Copy-Item .env.example .env
```

Configure your local database credentials and application settings. Do not commit `.env` or expose database passwords.

### 3. Start the Database

```bash
docker compose up -d
```

### 4. Start Ollama

Pull the required models:

```bash
ollama pull nomic-embed-text
ollama pull qwen2.5:3b
```

Ensure Ollama is running locally at:

```text
http://localhost:11434
```

### 5. Start the Backend

From the project root:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

Backend:

```text
http://localhost:8080
```

### 6. Start the Frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

## Current Technical Limitations

- Semantic similarity is calculated in Java after retrieving stored chunks; a PostgreSQL vector index is not currently used by the retrieval implementation.
- Embeddings are stored as text representations in PostgreSQL.
- The current semantic retrieval implementation fetches stored chunks and ranks them using cosine similarity.
- Cloud deployment is not yet fully functional end to end because the deployed backend does not have a confirmed working connection to the Ollama inference service.

## Future Enhancements

- Hybrid search combining keyword and semantic retrieval.
- Retrieval evaluation using Recall@3 and MRR@3.
- Improved retrieval efficiency for larger document collections.
- User authentication and document-level access control.
- Reliable hosted model integration.
- Expanded automated testing and error handling.

## Author

**Nisha Dubalgunde**

GitHub: [nishadubalgunde](https://github.com/nishadubalgunde)


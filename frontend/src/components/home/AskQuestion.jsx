
import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  Sparkles,
  LoaderCircle,
  FileText,
  BookOpen,
  AlertCircle,
  CheckSquare,
} from 'lucide-react'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'
).replace(/\/$/, '')

function AskQuestion() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [sources, setSources] = useState([])
  const [documents, setDocuments] = useState([])
  const [selectedDocumentIds, setSelectedDocumentIds] = useState([])
  const [loading, setLoading] = useState(false)
  const [documentsLoading, setDocumentsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/documents`)

        if (!response.ok) {
          throw new Error('Unable to load uploaded documents.')
        }

        const data = await response.json()
        setDocuments(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Document loading failed:', err)
        setError('Unable to load your document library.')
      } finally {
        setDocumentsLoading(false)
      }
    }

    fetchDocuments()
  }, [])

  const toggleDocument = (documentId) => {
    setSelectedDocumentIds((previous) =>
      previous.includes(documentId)
        ? previous.filter((id) => id !== documentId)
        : [...previous, documentId]
    )
  }

  const handleAsk = async (e) => {
    e.preventDefault()

    const trimmedQuestion = question.trim()

    if (!trimmedQuestion || loading) return

    setLoading(true)
    setAnswer('')
    setSources([])
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/api/rag/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: trimmedQuestion,
          ...(selectedDocumentIds.length > 0 && {
            documentIds: selectedDocumentIds,
          }),
        }),
      })

      if (!response.ok) {
        const message = await response.text()
        throw new Error(
          message || `Request failed with status ${response.status}`
        )
      }

      const data = await response.json()

      if (typeof data.answer !== 'string' || !data.answer.trim()) {
        throw new Error('The server returned an empty answer.')
      }

      setAnswer(data.answer)
      setSources(
        Array.isArray(data.sources)
          ? data.sources.filter(
              (source) =>
                source &&
                typeof source === 'object' &&
                source.documentId &&
                source.filename
            )
          : []
      )
    } catch (err) {
      console.error('RAG request failed:', err)

      setError(
        err.message === 'Failed to fetch'
          ? 'Unable to connect to RetrievalX. Check that the backend is running.'
          : err.message || 'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      id="ask-library"
      className="max-w-5xl mx-auto px-6 md:px-10 py-16"
    >
      <div className="bg-[#29352E] text-[#F5F3EC] rounded-3xl p-7 md:p-12">

        <div className="flex items-center gap-2 text-sm text-[#DDE4D8] mb-5">
          <Sparkles size={17} />
          YOUR RESEARCH ASSISTANT
        </div>

        <h2 className="text-3xl md:text-4xl font-medium leading-tight">
          Every document has
          <br />
          something to tell you.
        </h2>

        <p className="text-sm text-[#DDE4D8]/70 mt-4 mb-8">
          Ask questions and discover information from your uploaded documents.
        </p>

        {/* Document selector */}
        <div className="mb-6 bg-white/5 border border-white/15 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckSquare size={17} className="text-[#DDE4D8]" />
            <h3 className="text-sm font-medium">Choose your documents</h3>
          </div>

          <p className="text-xs text-[#DDE4D8]/65 mb-4">
            Leave everything unchecked to search your entire library.
          </p>

          {documentsLoading ? (
            <p className="text-sm text-[#DDE4D8]/70">
              Loading documents...
            </p>
          ) : documents.length === 0 ? (
            <p className="text-sm text-[#DDE4D8]/70">
              No uploaded documents found. Upload a PDF first.
            </p>
          ) : (
            <div className="space-y-3 max-h-52 overflow-y-auto">
              {documents.map((document) => (
                <label
                  key={document.id}
                  className="flex items-center gap-3 cursor-pointer text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selectedDocumentIds.includes(document.id)}
                    onChange={() => toggleDocument(document.id)}
                    disabled={loading}
                    className="accent-[#71816C] w-4 h-4 shrink-0"
                  />

                  <FileText size={17} className="text-[#DDE4D8] shrink-0" />

                  <span className="break-all">
                    {document.filename}
                  </span>
                </label>
              ))}
            </div>
          )}

          <p className="text-xs text-[#DDE4D8] mt-4">
            {selectedDocumentIds.length === 0
              ? 'Searching all documents'
              : `${selectedDocumentIds.length} document(s) selected`}
          </p>
        </div>

        {/* Question form */}
        <form
          onSubmit={handleAsk}
          className="bg-[#F5F3EC] rounded-2xl p-2 flex flex-col sm:flex-row gap-2"
        >
          <label htmlFor="library-question" className="sr-only">
            Ask a question about your documents
          </label>

          <input
            id="library-question"
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What would you like to understand?"
            className="flex-1 min-w-0 px-4 py-4 bg-transparent text-[#29352E] outline-none text-sm"
            disabled={loading}
            maxLength={1000}
          />

          <button
            type="submit"
            disabled={loading || !question.trim() || documentsLoading}
            className="bg-[#71816C] text-white px-6 py-4 rounded-xl flex items-center justify-center gap-2 text-sm hover:bg-[#596B55] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? (
              <>
                <LoaderCircle size={17} className="animate-spin" />
                Thinking...
              </>
            ) : (
              <>
                Ask question
                <ArrowUpRight size={17} />
              </>
            )}
          </button>
        </form>

        {loading && (
          <p className="mt-5 text-sm text-[#DDE4D8]/80" role="status">
            Searching your documents and generating an answer...
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-3 text-sm text-red-200 bg-red-950/20 border border-red-200/20 rounded-xl p-4"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {answer && (
          <div
            className="mt-8 bg-white/10 border border-white/15 rounded-2xl p-6"
            aria-live="polite"
          >
            <p className="text-xs text-[#DDE4D8] uppercase tracking-widest mb-3">
              Answer
            </p>

            <p className="text-sm leading-7 whitespace-pre-wrap">
              {answer}
            </p>

            {sources.length > 0 ? (
              <div className="mt-7 pt-6 border-t border-white/15">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen size={17} className="text-[#DDE4D8]" />
                  <h3 className="text-sm font-medium">
                    Sources ({sources.length})
                  </h3>
                </div>

                <div className="space-y-3">
                  {sources.map((source, index) => (
                    <details
                      key={`${source.documentId}-${source.chunkIndex ?? index}`}
                      className="group bg-white/5 border border-white/10 rounded-xl p-4"
                    >
                      <summary className="cursor-pointer list-none flex items-center gap-3">
                        <FileText size={19} className="shrink-0 text-[#DDE4D8]" />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium break-words">
                            {source.filename}
                          </p>
                          <p className="text-xs text-[#DDE4D8]/60 mt-1">
                            Chunk index: {source.chunkIndex ?? 'Unavailable'}
                          </p>
                        </div>

                        <span className="text-xs text-[#DDE4D8] group-open:hidden">
                          View
                        </span>
                        <span className="text-xs text-[#DDE4D8] hidden group-open:inline">
                          Hide
                        </span>
                      </summary>

                      {source.excerpt && (
                        <div className="mt-4 pt-4 border-t border-white/10">
                          <p className="text-xs uppercase tracking-wider text-[#DDE4D8]/60 mb-2">
                            Retrieved excerpt
                          </p>
                          <p className="text-sm leading-6 whitespace-pre-wrap text-[#F5F3EC]/85">
                            {source.excerpt}
                          </p>
                        </div>
                      )}
                    </details>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-6 pt-5 border-t border-white/15 text-xs text-[#DDE4D8]/70">
                No source references were returned for this answer.
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export default AskQuestion

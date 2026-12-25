
import { useCallback, useEffect, useState } from 'react'
import { FileText, RefreshCw, Trash2 } from 'lucide-react'
import DocumentUpload from '../components/documents/DocumentUpload'

const API_BASE_URL = (
import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? 'http://localhost:8080'
    : 'https://retrievalx.onrender.com')
).replace(/\/$/, '')

function Documents() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [message, setMessage] = useState('')

  const fetchDocuments = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/api/documents`)

      if (!response.ok) {
        throw new Error(`Failed to load documents: ${response.status}`)
      }

      const data = await response.json()
      setDocuments(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message || 'Unable to load documents.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDocuments()
  }, [fetchDocuments])

  const handleDelete = async (doc) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${doc.filename}"?\n\nThis will permanently remove the PDF and its stored chunks.`
    )

    if (!confirmed) return

    setDeletingId(doc.id)
    setError('')
    setMessage('')

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/documents/${doc.id}`,
        {
          method: 'DELETE',
        }
      )

      if (!response.ok) {
        throw new Error(`Failed to delete document: ${response.status}`)
      }

      setDocuments((previousDocuments) =>
        previousDocuments.filter((item) => item.id !== doc.id)
      )

      setMessage(`"${doc.filename}" was deleted successfully.`)
    } catch (err) {
      setError(err.message || 'Unable to delete document.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="min-h-screen bg-[#F5F3EC] px-6 py-12">
      <div className="mx-auto max-w-6xl">

        <div className="mb-10">
          <p className="mb-2 text-sm font-medium uppercase tracking-[0.2em] text-[#71816C]">
            Your workspace
          </p>

          <h1 className="text-4xl font-semibold text-[#29352E]">
            Documents
          </h1>

          <p className="mt-3 text-[#71816C]">
            Upload and manage your PDF knowledge library.
          </p>
        </div>

        <DocumentUpload onUploadSuccess={fetchDocuments} />

        <section className="mt-12">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-[#29352E]">
                Your library
              </h2>

              <p className="mt-1 text-sm text-[#71816C]">
                {documents.length} document(s) available
              </p>
            </div>

            <button
              onClick={fetchDocuments}
              disabled={loading || deletingId !== null}
              className="flex items-center gap-2 rounded-xl border border-[#29352E]/15 px-4 py-2 text-sm text-[#29352E] hover:bg-[#DDE4D8] disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {message && (
            <div className="mb-5 rounded-xl border border-[#71816C]/30 bg-[#DDE4D8] p-4 text-sm text-[#29352E]">
              {message}
            </div>
          )}

          {loading ? (
            <p className="py-8 text-[#71816C]">
              Loading documents...
            </p>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-white p-5 text-red-700">
              {error}

              <button
                onClick={fetchDocuments}
                className="ml-3 underline"
              >
                Try again
              </button>
            </div>
          ) : documents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#71816C]/40 bg-white/60 p-12 text-center">
              <FileText
                className="mx-auto mb-4 text-[#71816C]"
                size={36}
              />

              <h3 className="text-lg font-medium text-[#29352E]">
                No documents yet
              </h3>

              <p className="mt-2 text-sm text-[#71816C]">
                Upload your first PDF to start building your library.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {documents.map((doc) => (
                <article
                  key={doc.id}
                  className="flex items-start gap-4 rounded-2xl border border-[#29352E]/10 bg-white/80 p-5"
                >
                  <div className="rounded-xl bg-[#DDE4D8] p-3 text-[#29352E]">
                    <FileText size={24} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-medium text-[#29352E]">
                      {doc.filename || 'Untitled document'}
                    </h3>

                    <p className="mt-2 text-xs text-[#71816C]">
                      {doc.fileSize != null
                        ? `${(doc.fileSize / 1024).toFixed(1)} KB`
                        : 'Size unavailable'}
                    </p>

                    <p className="mt-1 text-xs text-[#71816C]">
                      {doc.extractedText
                        ? 'Text extracted'
                        : 'Extraction unavailable'}
                    </p>

                    {doc.createdAt && (
                      <p className="mt-1 text-xs text-[#71816C]">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleDelete(doc)}
                    disabled={deletingId !== null}
                    title="Delete document"
                    aria-label={`Delete ${doc.filename}`}
                    className="shrink-0 rounded-xl border border-red-200 p-3 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === doc.id ? (
                      <RefreshCw size={18} className="animate-spin" />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}

export default Documents

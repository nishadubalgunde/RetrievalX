
import { useEffect, useState } from 'react'
import { FileText, ArrowUpRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'

function formatFileSize(bytes) {
  if (!bytes) return '0 KB'

  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    : `${(bytes / 1024).toFixed(1)} KB`
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function RecentDocuments() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchDocuments = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch('http://localhost:8080/api/documents')

      if (!response.ok) {
        throw new Error(`Failed to load documents: ${response.status}`)
      }

      const data = await response.json()

      if (!Array.isArray(data)) {
        throw new Error('Unexpected documents API response.')
      }

      const sortedDocuments = [...data].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      )

      setDocuments(sortedDocuments.slice(0, 3))
    } catch (err) {
      setError(err.message || 'Unable to load documents.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDocuments()
  }, [])

  return (
    <section className="max-w-7xl mx-auto px-6 md:px-10 py-20">

      {/* Section Heading */}
      <div className="flex flex-wrap justify-between items-end gap-4 mb-8">
        <div>
          <p className="text-xs tracking-[.2em] text-[#71816C] mb-3">
            YOUR COLLECTION
          </p>

          <h2 className="text-3xl md:text-4xl font-medium">
            Recent documents
          </h2>

          <p className="text-sm text-[#71816C] mt-3">
            Your latest additions to the knowledge library.
          </p>
        </div>

        <Link
          to="/documents"
          className="flex items-center gap-2 text-sm border border-[#29352E]/20 rounded-xl px-5 py-3 hover:bg-[#DDE4D8] transition-colors"
        >
          View all <ArrowUpRight size={16} />
        </Link>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-12 text-center text-[#71816C]">
          <RefreshCw size={22} className="animate-spin mx-auto mb-3" />
          Loading your documents...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-white/60 border border-[#29352E]/10 rounded-2xl p-8 text-center">
          <p className="text-sm text-red-700 mb-4">{error}</p>

          <button
            onClick={fetchDocuments}
            className="text-sm underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && documents.length === 0 && (
        <div className="bg-white/60 border border-[#29352E]/10 rounded-2xl p-12 text-center">
          <FileText size={32} className="mx-auto text-[#71816C] mb-4" />

          <h3 className="text-lg font-medium">Your library is waiting.</h3>

          <p className="text-sm text-[#71816C] mt-2">
            Upload your first PDF to get started.
          </p>

          <Link
            to="/documents"
            className="inline-flex mt-5 bg-[#29352E] text-white rounded-xl px-5 py-3 text-sm"
          >
            Upload document
          </Link>
        </div>
      )}

      {/* Document Cards */}
      {!loading && !error && documents.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {documents.map((doc) => (
            <article
              key={doc.id}
              className="bg-white/60 border border-[#29352E]/10 rounded-2xl p-6 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#29352E]/5 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-7">
                <div className="w-12 h-12 rounded-xl bg-[#DDE4D8] flex items-center justify-center">
                  <FileText size={22} />
                </div>

                <span className="text-[10px] tracking-wider bg-[#DDE4D8] text-[#29352E] rounded-full px-3 py-2">
                  {doc.status}
                </span>
              </div>

              <h3 className="font-medium text-sm leading-6 break-words">
                {doc.filename}
              </h3>

              <div className="flex flex-wrap gap-2 text-xs text-[#71816C] mt-3">
                <span>{formatFileSize(doc.fileSize)}</span>
                <span>·</span>
                <span>{formatDate(doc.createdAt)}</span>
              </div>

              <div className="border-t border-[#29352E]/10 mt-6 pt-4 flex justify-between text-xs text-[#71816C]">
                <span>{doc.contentType || 'Document'}</span>
                <span>{doc.extractedText ? 'Text extracted' : 'Extraction unavailable'}</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default RecentDocuments

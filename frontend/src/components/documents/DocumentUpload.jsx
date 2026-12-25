
import { useState } from 'react'
import {
  Upload,
  FileText,
  LoaderCircle,
  CheckCircle2,
} from 'lucide-react'
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? 'http://localhost:8080'
    : 'https://retrievalx.onrender.com')

function DocumentUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleUpload = async (e) => {
    e.preventDefault()

    if (!file) {
      setError('Please select a PDF file first.')
      return
    }

    if (file.type !== 'application/pdf') {
      setError('Only PDF files are supported.')
      return
    }

    setLoading(true)
    setError('')
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(
     `${API_BASE_URL}/api/documents/upload`,
        {
          method: 'POST',
          body: formData,
        }
      )

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`)
      }

      setMessage('Document uploaded successfully!')
      setFile(null)

      if (onUploadSuccess) {
        await onUploadSuccess()
      }
    } catch (err) {
      setError(err.message || 'Unable to upload document.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="bg-white/70 border border-[#29352E]/10 rounded-2xl p-7">

      <div className="flex items-center gap-3 mb-5">
        <div className="w-11 h-11 rounded-xl bg-[#DDE4D8] flex items-center justify-center">
          <Upload size={21} />
        </div>

        <div>
          <h2 className="font-medium text-lg">Add a document</h2>
          <p className="text-xs text-[#71816C] mt-1">
            Upload a PDF to your knowledge library.
          </p>
        </div>
      </div>

      <form onSubmit={handleUpload}>
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#71816C]/40 rounded-xl p-9 cursor-pointer hover:bg-[#DDE4D8]/30 transition-colors">

          <FileText size={30} className="text-[#71816C] mb-3" />

          <span className="text-sm font-medium">
            {file ? file.name : 'Choose a PDF document'}
          </span>

          <span className="text-xs text-[#71816C] mt-2">
            PDF files only
          </span>

          <input
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              setFile(e.target.files?.[0] || null)
              setError('')
              setMessage('')
            }}
          />
        </label>

        <button
          type="submit"
          disabled={loading || !file}
          className="w-full mt-5 bg-[#29352E] text-white rounded-xl py-4 text-sm flex justify-center items-center gap-2 hover:bg-[#71816C] disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload size={17} />
              Upload document
            </>
          )}
        </button>
      </form>

      {message && (
        <p className="flex items-center gap-2 text-sm text-[#596B55] mt-4">
          <CheckCircle2 size={17} />
          {message}
        </p>
      )}

      {error && (
        <p className="text-sm text-red-700 mt-4">{error}</p>
      )}

    </section>
  )
}

export default DocumentUpload


import { BookOpen } from 'lucide-react'

function Logo({ showTagline = true, light = false }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          light
            ? 'bg-[#F5F3EC] text-[#29352E]'
            : 'bg-[#29352E] text-[#F5F3EC]'
        }`}
      >
        <BookOpen size={21} strokeWidth={1.8} />
      </div>

      <div>
        <h1
          className={`text-lg font-semibold tracking-tight ${
            light ? 'text-[#F5F3EC]' : 'text-[#29352E]'
          }`}
        >
          RetrievalX
        </h1>

        {showTagline && (
          <p
            className={`text-[11px] ${
              light ? 'text-[#DDE4D8]' : 'text-[#71816C]'
            }`}
          >
            Your research library
          </p>
        )}
      </div>
    </div>
  )
}

export default Logo

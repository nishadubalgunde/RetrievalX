
import { useEffect, useRef } from 'react'
import { ArrowDownRight, FileText, BookOpen } from 'lucide-react'
import { gsap } from 'gsap'

function Hero() {
  const heroRef = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-content > *', {
        y: 35,
        opacity: 0,
        duration: 0.9,
        stagger: 0.15,
        ease: 'power3.out',
      })

      gsap.to('.floating-document', {
        y: -12,
        rotation: 2,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      })
    }, heroRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={heroRef}
      className="max-w-7xl mx-auto px-6 md:px-10 py-20 md:py-28"
    >
      <div className="grid lg:grid-cols-2 gap-16 items-center">

        {/* Left Content */}
        <div className="hero-content">
          <div className="inline-flex items-center gap-2 border border-[#71816C]/30 rounded-full px-4 py-2 text-xs text-[#71816C] mb-8">
            <span className="w-2 h-2 rounded-full bg-[#71816C]" />
            YOUR PERSONAL KNOWLEDGE SPACE
          </div>

          <h1 className="text-5xl md:text-7xl font-medium leading-[1.08] tracking-tight">
            Knowledge
            <br />
            deserves a
            <br />
            <span className="text-[#71816C] italic">better home.</span>
          </h1>

          <p className="text-[#71816C] text-base md:text-lg leading-8 max-w-lg mt-8">
            Your documents hold valuable ideas. Bring them together,
            explore their connections and find answers with an intelligent
            research assistant grounded in your own knowledge.
          </p>

          <div className="flex flex-wrap gap-4 mt-9">
            <a
              href="/documents"
              className="bg-[#29352E] text-[#F5F3EC] rounded-xl px-6 py-4 text-sm flex items-center gap-3 hover:bg-[#71816C] transition-colors"
            >
              Explore your library
              <ArrowDownRight size={18} />
            </a>

            <a
              href="/chat"
              className="border border-[#29352E]/20 rounded-xl px-6 py-4 text-sm hover:bg-[#DDE4D8] transition-colors"
            >
              Ask a question
            </a>
          </div>
        </div>

        {/* Right Visual */}
        <div className="relative min-h-[400px] flex items-center justify-center">

          <div className="absolute w-72 h-72 md:w-96 md:h-96 rounded-full bg-[#DDE4D8]/70" />

          <div className="floating-document relative w-64 md:w-80 bg-white rounded-2xl shadow-2xl shadow-[#29352E]/10 p-7 rotate-[-5deg]">
            <div className="flex justify-between items-center mb-10">
              <div className="w-10 h-10 rounded-xl bg-[#DDE4D8] flex items-center justify-center">
                <BookOpen size={20} />
              </div>
              <span className="text-[10px] tracking-widest text-[#71816C]">
                RESEARCH NOTE 001
              </span>
            </div>

            <p className="text-xs text-[#71816C] mb-3">
              KNOWLEDGE ARCHIVE
            </p>

            <h3 className="text-2xl font-medium leading-tight mb-6">
              Ideas become valuable when they connect.
            </h3>

            <div className="space-y-3">
              <div className="h-2 bg-[#DDE4D8] rounded-full w-full" />
              <div className="h-2 bg-[#DDE4D8] rounded-full w-5/6" />
              <div className="h-2 bg-[#DDE4D8] rounded-full w-4/6" />
            </div>

            <div className="border-t border-[#29352E]/10 mt-8 pt-5 flex justify-between items-center">
              <div className="flex items-center gap-2 text-xs text-[#71816C]">
                <FileText size={15} />
                knowledge.pdf
              </div>
              <span className="text-xs">01 / 04</span>
            </div>
          </div>

          <div className="absolute bottom-8 right-0 md:right-4 bg-[#29352E] text-[#F5F3EC] rounded-xl px-4 py-3 shadow-lg">
            <p className="text-[10px] text-[#DDE4D8]">YOUR LIBRARY</p>
            <p className="text-sm font-medium mt-1">Knowledge, connected.</p>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Hero
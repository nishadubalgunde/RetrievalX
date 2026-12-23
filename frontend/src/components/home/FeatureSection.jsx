
import { FileText, Search, Sparkles, ArrowUpRight } from 'lucide-react'

const features = [
  {
    number: '01',
    icon: FileText,
    title: 'One home for your documents',
    description:
      'Upload your PDF documents and bring scattered information into one organized knowledge library.',
    label: 'DOCUMENT MANAGEMENT',
  },
  {
    number: '02',
    icon: Search,
    title: 'Search beyond keywords',
    description:
      'Semantic search understands the meaning behind your questions and finds relevant information.',
    label: 'SEMANTIC RETRIEVAL',
  },
  {
    number: '03',
    icon: Sparkles,
    title: 'Answers grounded in knowledge',
    description:
      'Generate contextual answers using information retrieved from your own uploaded documents.',
    label: 'RETRIEVAL AUGMENTED GENERATION',
  },
]

function FeatureSection() {
  return (
    <section className="bg-[#DDE4D8]/50 py-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        {/* Section Heading */}
        <div className="max-w-2xl mb-14">
          <p className="text-xs tracking-[.2em] text-[#71816C] mb-4">
            WHAT MAKES RETRIEVALX DIFFERENT
          </p>

          <h2 className="text-4xl md:text-5xl font-medium leading-tight">
            From scattered files
            <br />
            to <span className="italic text-[#71816C]">connected knowledge.</span>
          </h2>

          <p className="text-[#71816C] leading-7 mt-5 max-w-xl">
            More than document storage. RetrievalX brings document
            understanding and intelligent retrieval into one workspace.
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <article
                key={feature.number}
                className="group bg-[#F5F3EC] border border-[#29352E]/10 rounded-2xl p-7 md:p-8 hover:-translate-y-2 hover:shadow-xl hover:shadow-[#29352E]/5 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-12">
                  <div className="w-12 h-12 rounded-xl bg-[#DDE4D8] flex items-center justify-center">
                    <Icon size={22} strokeWidth={1.7} />
                  </div>

                  <span className="text-sm text-[#71816C]">
                    {feature.number}
                  </span>
                </div>

                <p className="text-[10px] tracking-[.15em] text-[#71816C] mb-3">
                  {feature.label}
                </p>

                <h3 className="text-xl font-medium mb-4">
                  {feature.title}
                </h3>

                <p className="text-sm text-[#71816C] leading-7">
                  {feature.description}
                </p>

                <div className="border-t border-[#29352E]/10 mt-8 pt-5 flex justify-end">
                  <ArrowUpRight
                    size={19}
                    className="text-[#71816C] group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform"
                  />
                </div>
              </article>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default FeatureSection

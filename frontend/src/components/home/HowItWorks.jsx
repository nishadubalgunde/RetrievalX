
import { Upload, Search, Sparkles, ArrowRight } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload documents',
    description:
      'Upload PDF files. RetrievalX extracts their text and divides it into smaller searchable chunks.',
    detail: 'PDF PROCESSING',
  },
  {
    number: '02',
    icon: Search,
    title: 'Retrieve relevant context',
    description:
      'Your question is converted into an embedding and compared with stored document chunks using semantic similarity.',
    detail: 'SEMANTIC SEARCH',
  },
  {
    number: '03',
    icon: Sparkles,
    title: 'Generate an answer',
    description:
      'The retrieved context is passed to the language model to generate an answer grounded in your documents.',
    detail: 'LLM GENERATION',
  },
]

function HowItWorks() {
  return (
    <section className="py-24 bg-[#F5F3EC]">
      <div className="max-w-7xl mx-auto px-6 md:px-10">

        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs tracking-[.2em] text-[#71816C] mb-4">
            THE PROCESS
          </p>

          <h2 className="text-4xl md:text-5xl font-medium leading-tight">
            Three steps.
            <br />
            <span className="italic text-[#71816C]">
              One connected library.
            </span>
          </h2>

          <p className="text-[#71816C] leading-7 mt-5">
            From uploading a document to receiving a contextual answer,
            here's how RetrievalX works.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon

            return (
              <div key={step.number} className="relative">

                <article className="h-full bg-white/60 border border-[#29352E]/10 rounded-2xl p-8 hover:bg-[#DDE4D8]/40 transition-colors">

                  <div className="flex items-center justify-between mb-10">
                    <div className="w-14 h-14 rounded-2xl bg-[#DDE4D8] flex items-center justify-center">
                      <Icon size={25} strokeWidth={1.6} />
                    </div>

                    <span className="text-sm text-[#71816C]">
                      STEP {step.number}
                    </span>
                  </div>

                  <p className="text-[10px] tracking-[.16em] text-[#71816C] mb-3">
                    {step.detail}
                  </p>

                  <h3 className="text-xl font-medium mb-4">
                    {step.title}
                  </h3>

                  <p className="text-sm text-[#71816C] leading-7">
                    {step.description}
                  </p>

                </article>

                {index !== 2 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-6 z-10 w-12 h-12 rounded-full bg-[#29352E] text-[#F5F3EC] items-center justify-center">
                    <ArrowRight size={18} />
                  </div>
                )}

              </div>
            )
          })}
        </div>

      </div>
    </section>
  )
}

export default HowItWorks

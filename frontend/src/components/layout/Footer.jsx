
import { ArrowUpRight, Code2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from './Logo'

function Footer() {
  return (
    <footer className="bg-[#29352E] text-[#F5F3EC] mt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">

        {/* Footer Main Content */}
        <div className="grid md:grid-cols-2 gap-12 pb-12 border-b border-white/15">

          {/* Brand Section */}
          <div>
            <Logo light />

            <p className="text-sm text-[#DDE4D8]/70 max-w-sm leading-7 mt-5">
              A thoughtful space to organize documents, explore knowledge
              and discover answers grounded in your own information.
            </p>
          </div>

          {/* Footer Links */}
          <div className="grid grid-cols-2 gap-8">

            <div>
              <h3 className="text-xs uppercase tracking-widest text-[#DDE4D8]/60 mb-5">
                Explore
              </h3>

              <div className="flex flex-col gap-4 text-sm">
                <Link to="/" className="hover:text-[#DDE4D8] transition-colors">
                  Home
                </Link>

                <Link to="/documents" className="hover:text-[#DDE4D8] transition-colors">
                  Documents
                </Link>

                <Link to="/chat" className="hover:text-[#DDE4D8] transition-colors">
                  Ask Library
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs uppercase tracking-widest text-[#DDE4D8]/60 mb-5">
                Project
              </h3>

              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 text-sm hover:text-[#DDE4D8] transition-colors"
              >
                <Code2 size={17} />
                GitHub
                <ArrowUpRight size={14} />
              </a>
            </div>

          </div>
        </div>

        {/* Copyright */}
        <div className="pt-7 flex flex-col sm:flex-row justify-between gap-3 text-xs text-[#DDE4D8]/60">
          <p>
            © {new Date().getFullYear()} RetrievalX. All rights reserved.
          </p>

          <p>Built for curious minds.</p>
        </div>

      </div>
    </footer>
  )
}

export default Footer

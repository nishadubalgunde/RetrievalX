
import { useState } from 'react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import Logo from './Logo'

const navItems = [
  { name: 'Home', path: '/' },
  { name: 'Documents', path: '/documents' },
  { name: 'Ask Library', path: '/chat' },
]

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const linkStyle = ({ isActive }) =>
    `text-sm transition-colors ${
      isActive
        ? 'text-[#29352E] font-semibold'
        : 'text-[#71816C] hover:text-[#29352E]'
    }`

  return (
    <nav className="w-full bg-[#F5F3EC]/95 border-b border-[#29352E]/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">

        <Link to="/" aria-label="RetrievalX home">
          <Logo />
        </Link>

        <div className="hidden md:flex items-center gap-10">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={linkStyle}
            >
              {item.name}
            </NavLink>
          ))}
        </div>

        <div className="hidden md:block">
          <Link
            to="/chat"
            className="bg-[#29352E] text-[#F5F3EC] px-5 py-3 rounded-xl text-sm flex items-center gap-2 hover:bg-[#71816C] transition-colors"
          >
            Start exploring <ArrowUpRight size={16} />
          </Link>
        </div>

        <button
          className="md:hidden p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#29352E]/10 px-6 py-5 flex flex-col gap-5">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={linkStyle}
              onClick={() => setMenuOpen(false)}
            >
              {item.name}
            </NavLink>
          ))}

          <Link
            to="/chat"
            onClick={() => setMenuOpen(false)}
            className="bg-[#29352E] text-[#F5F3EC] rounded-xl px-4 py-3 text-sm text-center"
          >
            Start exploring
          </Link>
        </div>
      )}
    </nav>
  )
}

export default Navbar

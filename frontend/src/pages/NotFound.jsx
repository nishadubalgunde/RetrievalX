import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center">
      <h1 className="text-5xl font-semibold">404</h1>
      <p className="mt-3 text-[#71816C]">Page not found.</p>
      <Link to="/" className="mt-5 underline">Return home</Link>
    </div>
  )
}

export default NotFound
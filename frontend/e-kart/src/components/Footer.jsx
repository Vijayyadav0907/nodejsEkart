import { Link } from 'react-router-dom'

const Footer = () => (
  <footer className="border-t bg-[#171717] text-white">
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-10 lg:px-8">
      <div><Link to="/" className="text-xl font-bold">e-Kart</Link><p className="mt-2 text-sm text-white/60">Thoughtful shopping for everyday life.</p></div>
      <div className="flex gap-5 text-sm text-white/70"><Link to="/products" className="hover:text-white">Products</Link><Link to="/about" className="hover:text-white">About</Link><Link to="/contact" className="hover:text-white">Contact</Link></div>
      <p className="text-sm text-white/50">© {new Date().getFullYear()} e-Kart</p>
    </div>
  </footer>
)

export default Footer

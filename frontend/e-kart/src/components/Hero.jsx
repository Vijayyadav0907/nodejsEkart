import { Link } from 'react-router-dom'

const Hero = () => (
  <section className="overflow-hidden bg-[#fff0f8]">
    <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-28">
      <div>
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#9d4d68]">Shopping made simple</p>
        <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-[#171717] sm:text-6xl">Everything you want, delivered with care.</h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Discover thoughtful products, transparent prices, and a shopping experience designed around you.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/products" className="rounded-md bg-[#171717] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black">Explore products</Link>
          <Link to="/signup" className="rounded-md border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-[#171717] transition hover:bg-black/5">Create an account</Link>
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-lg">
        <div className="absolute -inset-4 rounded-[2rem] bg-[#f5c6da]/50 blur-2xl" />
        <div className="relative rounded-[2rem] bg-[#171717] p-8 text-white shadow-2xl sm:p-12">
          <div className="flex items-start justify-between"><span className="rounded-full bg-white/10 px-3 py-1 text-xs">New collection</span><span className="text-3xl">✦</span></div>
          <p className="mt-20 text-sm text-white/60">Curated for everyday living</p>
          <p className="mt-2 text-3xl font-semibold">Find your next favourite.</p>
        </div>
      </div>
    </div>
  </section>
)

export default Hero

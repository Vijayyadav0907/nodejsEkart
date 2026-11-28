const features = [
  { icon: '✦', title: 'Curated selection', text: 'Products chosen for quality, usefulness, and everyday value.' },
  { icon: '↗', title: 'Quick delivery', text: 'Simple tracking and reliable delivery from checkout to doorstep.' },
  { icon: '♡', title: 'Made for you', text: 'A friendly experience that keeps your preferences at the centre.' },
]

const Features = () => (
  <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
    <div className="mb-10 max-w-xl"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#9d4d68]">Why e-Kart</p><h2 className="mt-3 text-3xl font-bold tracking-tight">A better way to shop online.</h2></div>
    <div className="grid gap-5 md:grid-cols-3">
      {features.map((feature) => <article key={feature.title} className="rounded-2xl border bg-white p-6 shadow-sm"><span className="flex size-11 items-center justify-center rounded-full bg-[#fff0f8] text-xl text-[#9d4d68]">{feature.icon}</span><h3 className="mt-5 text-lg font-semibold">{feature.title}</h3><p className="mt-2 leading-7 text-muted-foreground">{feature.text}</p></article>)}
    </div>
  </section>
)

export default Features

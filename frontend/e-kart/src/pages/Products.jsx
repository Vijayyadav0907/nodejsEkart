import { AlertCircle, LoaderCircle, Search, SlidersHorizontal } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import FilterSidebar from '@/components/FilterSidebar'
import ProductCard from '@/components/ProductCard'
import { getProducts } from '@/lib/api'

const initialFilters = { search: '', category: 'all', brand: 'all', minPrice: '', maxPrice: '' }

const Products = () => {
  const [products, setProducts] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [sort, setSort] = useState('featured')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getProducts(controller.signal)
      .then(setProducts)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
      .finally(() => setLoading(false))
    return () => controller.abort()
  }, [])

  const categories = useMemo(() => [...new Set(products.map((product) => product.category).filter(Boolean))].sort(), [products])
  const brands = useMemo(() => [...new Set(products.map((product) => product.brand).filter(Boolean))].sort(), [products])

  const visibleProducts = useMemo(() => {
    const search = filters.search.trim().toLowerCase()
    const filtered = products.filter((product) => {
      const matchesSearch = !search || [product.productName, product.productDesc, product.brand, product.category].some((value) => value?.toLowerCase().includes(search))
      const matchesCategory = filters.category === 'all' || product.category === filters.category
      const matchesBrand = filters.brand === 'all' || product.brand === filters.brand
      const price = Number(product.productPrice)
      const matchesMin = filters.minPrice === '' || price >= Number(filters.minPrice)
      const matchesMax = filters.maxPrice === '' || price <= Number(filters.maxPrice)
      return matchesSearch && matchesCategory && matchesBrand && matchesMin && matchesMax
    })

    return [...filtered].sort((a, b) => {
      if (sort === 'price-low') return Number(a.productPrice) - Number(b.productPrice)
      if (sort === 'price-high') return Number(b.productPrice) - Number(a.productPrice)
      if (sort === 'name') return a.productName.localeCompare(b.productName)
      return 0
    })
  }, [filters, products, sort])

  const updateFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value }))

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">Curated for you</p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Find something you’ll love.</h1>
        <p className="mt-3 text-muted-foreground">Browse our latest products, filter by what matters, and discover your next favorite.</p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-10 pl-9" placeholder="Search products, brands, or categories..." value={filters.search} onChange={(event) => updateFilter('search', event.target.value)} />
        </div>
        <Button type="button" variant="outline" className="gap-2 lg:hidden" onClick={() => setMobileFiltersOpen((open) => !open)}>
          <SlidersHorizontal className="size-4" /> Filters
        </Button>
        <select value={sort} onChange={(event) => setSort(event.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30">
          <option value="featured">Sort: Featured</option>
          <option value="price-low">Price: Low to high</option>
          <option value="price-high">Price: High to low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <div className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:block`}>
          <FilterSidebar filters={filters} categories={categories} brands={brands} onChange={updateFilter} onClear={() => setFilters(initialFilters)} />
        </div>
        <section aria-live="polite">
          <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
            <span>{loading ? 'Loading products...' : `${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'}`}</span>
          </div>
          {loading && <div className="flex min-h-72 items-center justify-center"><LoaderCircle className="size-8 animate-spin text-muted-foreground" /></div>}
          {!loading && error && <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-8 text-center"><AlertCircle className="size-8 text-destructive" /><p className="font-medium">{error}</p><p className="text-sm text-muted-foreground">Make sure the backend is running on port 5000.</p></div>}
          {!loading && !error && visibleProducts.length === 0 && <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center"><h2 className="font-semibold">No products found</h2><p className="mt-1 text-sm text-muted-foreground">Try clearing a filter or searching for something else.</p></div>}
          {!loading && !error && visibleProducts.length > 0 && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{visibleProducts.map((product) => <ProductCard key={product._id} product={product} />)}</div>}
        </section>
      </div>
    </main>
  )
}

export default Products

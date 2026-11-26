import { Filter, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const FilterSidebar = ({ filters, categories, brands, onChange, onClear }) => (
  <aside className="h-fit rounded-2xl border bg-background p-5 shadow-sm lg:sticky lg:top-6">
    <div className="mb-5 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Filter className="size-4" />
        <h2 className="font-semibold">Filters</h2>
      </div>
      <Button type="button" variant="ghost" size="sm" onClick={onClear}>
        <RotateCcw className="size-3.5" />
        Clear
      </Button>
    </div>

    <div className="space-y-5">
      <label className="block space-y-2">
        <span className="text-sm font-medium">Category</span>
        <select
          value={filters.category}
          onChange={(event) => onChange('category', event.target.value)}
          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
        >
          <option value="all">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category}</option>)}
        </select>
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-medium">Brand</span>
        <select
          value={filters.brand}
          onChange={(event) => onChange('brand', event.target.value)}
          className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-3 focus:ring-ring/30"
        >
          <option value="all">All brands</option>
          {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
        </select>
      </label>

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium">
          <SlidersHorizontal className="size-4" />
          Price range
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Input type="number" min="0" placeholder="Min" value={filters.minPrice} onChange={(event) => onChange('minPrice', event.target.value)} />
          <Input type="number" min="0" placeholder="Max" value={filters.maxPrice} onChange={(event) => onChange('maxPrice', event.target.value)} />
        </div>
      </div>
    </div>
  </aside>
)

export default FilterSidebar

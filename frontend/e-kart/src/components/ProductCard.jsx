import { Heart, ShoppingBag, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { addToCart } from '@/lib/api'
import { setCart } from '@/store/cartSlice'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'

const ProductCard = ({ product }) => {
  const [imageFailed, setImageFailed] = useState(false)
  const [adding, setAdding] = useState(false)
  const dispatch = useDispatch()
  const { user, accessToken } = useSelector((state) => state.auth)
  const imageUrl = product.productImg?.[0]?.url
  const price = Number(product.productPrice || 0)

  const handleAdd = async () => {
    if (!user || !accessToken) { toast.info('Please log in to add items to your cart'); return }
    setAdding(true)
    try { dispatch(setCart(await addToCart(accessToken, product._id))); toast.success('Added to cart') }
    catch (error) { toast.error(error.message || 'Unable to add item') }
    finally { setAdding(false) }
  }

  return (
    <Card className="h-full border-0 bg-background shadow-sm ring-1 ring-border transition-all hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={product.productName}
            className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-105"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 via-white to-slate-200 text-4xl font-bold text-slate-300">
            {product.productName?.charAt(0)?.toUpperCase() || 'P'}
          </div>
        )}
        <button
          type="button"
          aria-label={`Save ${product.productName}`}
          className="absolute right-3 top-3 rounded-full bg-background/90 p-2 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:text-rose-500"
        >
          <Heart className="size-4" />
        </button>
        {product.category && (
          <span className="absolute bottom-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
            {product.category}
          </span>
        )}
      </div>

      <CardContent className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1 text-xs text-amber-500">
          <Star className="size-3.5 fill-current" />
          <span className="text-muted-foreground">New arrival</span>
        </div>
        <h2 className="line-clamp-1 text-base font-semibold"><Link to={`/products/${product._id}`} className="hover:underline">{product.productName}</Link></h2>
        <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
          {product.productDesc}
        </p>
        <div className="mt-auto flex items-center justify-between pt-2">
          <span className="text-lg font-bold">₹{price.toLocaleString('en-IN')}</span>
          {product.brand && <span className="text-xs text-muted-foreground">{product.brand}</span>}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button type="button" className="w-full gap-2" onClick={handleAdd} disabled={adding}>
          <ShoppingBag className="size-4" />
          {adding ? 'Adding...' : 'Add to bag'}
        </Button>
      </CardFooter>
    </Card>
  )
}

export default ProductCard

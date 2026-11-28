import { AlertCircle, ChevronRight, LoaderCircle, Minus, Plus, ShoppingCart } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { addToCart, getProduct } from '@/lib/api'
import { setCart } from '@/store/cartSlice'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const ProductDetail = () => {
  const { productId } = useParams()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)
  const dispatch = useDispatch()
  const { user, accessToken } = useSelector((state) => state.auth)

  useEffect(() => {
    const controller = new AbortController()
    getProduct(productId, controller.signal).then(setProduct).catch((requestError) => { if (requestError.name !== 'AbortError') setError(requestError.message) }).finally(() => setLoading(false))
    return () => controller.abort()
  }, [productId])

  const handleAddToCart = async () => {
    if (!user || !accessToken) { toast.info('Please log in to add items to your cart'); return }
    setAdding(true)
    try { dispatch(setCart(await addToCart(accessToken, productId, quantity))); toast.success('Added to cart') } catch (requestError) { toast.error(requestError.message || 'Unable to add item to cart') } finally { setAdding(false) }
  }

  return <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8"><nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-muted-foreground"><Link to="/" className="hover:text-foreground">Home</Link><ChevronRight className="size-4" /><Link to="/products" className="hover:text-foreground">Products</Link><ChevronRight className="size-4" /><span className="max-w-48 truncate text-foreground">{product?.productName || 'Product'}</span></nav>{loading && <div className="flex min-h-72 items-center justify-center"><LoaderCircle className="size-8 animate-spin text-muted-foreground" /></div>}{!loading && error && <div className="flex min-h-72 flex-col items-center justify-center gap-3 text-center"><AlertCircle className="size-8 text-destructive" /><p className="font-medium">{error}</p><Link to="/products" className="text-sm underline">Back to products</Link></div>}{!loading && !error && product && <Card><CardContent className="grid gap-8 p-6 md:grid-cols-2 md:p-10"><div className="aspect-square overflow-hidden rounded-xl bg-muted">{product.productImg?.[0]?.url ? <img src={product.productImg[0].url} alt={product.productName} className="size-full object-cover" /> : <div className="flex size-full items-center justify-center text-6xl font-bold text-muted-foreground">{product.productName?.[0]}</div>}</div><div className="flex flex-col justify-center"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#9d4d68]">{product.category}</p><h1 className="mt-3 text-4xl font-bold tracking-tight">{product.productName}</h1><p className="mt-4 text-2xl font-bold">₹{Number(product.productPrice || 0).toLocaleString('en-IN')}</p><p className="mt-6 whitespace-pre-wrap leading-7 text-muted-foreground">{product.productDesc}</p><div className="mt-6 grid gap-2 text-sm"><p><span className="font-semibold">Brand:</span> {product.brand}</p><p><span className="font-semibold">Product ID:</span> <code className="rounded bg-muted px-2 py-1 text-xs">{product._id}</code></p></div><div className="mt-8 flex flex-col gap-3 sm:flex-row"><div className="flex h-10 items-center rounded-lg border border-input"><Button type="button" variant="ghost" size="icon-sm" aria-label="Decrease quantity" disabled={quantity <= 1 || adding} onClick={() => setQuantity((current) => current - 1)}><Minus /></Button><span className="w-10 text-center text-sm font-medium">{quantity}</span><Button type="button" variant="ghost" size="icon-sm" aria-label="Increase quantity" disabled={adding} onClick={() => setQuantity((current) => current + 1)}><Plus /></Button></div><Button type="button" className="h-10 flex-1 gap-2" disabled={adding} onClick={handleAddToCart}><ShoppingCart />{adding ? 'Adding...' : 'Add to cart'}</Button></div></div></CardContent></Card>}</main>
}

export default ProductDetail

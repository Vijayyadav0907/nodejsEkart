import { NavLink, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { clearCredentials } from '@/store/authSlice'
import { clearCart, setCart } from '@/store/cartSlice'
import { getApiUrl, getCart } from '@/lib/api'
import { ShoppingCart } from 'lucide-react'
import { useEffect } from 'react'

const links = [
  { label: 'Home', to: '/' },
  { label: 'Products', to: '/products' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const Navbar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, accessToken } = useSelector((state) => state.auth)
  const cartItems = useSelector((state) => state.cart.items)
  const isAuthenticated = Boolean(user && accessToken)
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  useEffect(() => {
    if (!isAuthenticated) { dispatch(clearCart()); return }
    getCart(accessToken).then((cart) => dispatch(setCart(cart))).catch(() => {})
  }, [accessToken, dispatch, isAuthenticated])

  const handleLogout = async () => {
    try {
      if (accessToken) {
        const response = await fetch(getApiUrl('/users/logout'), { method: 'POST', headers: { Authorization: `Bearer ${accessToken}` } })
        const data = await response.json()
        if (response.status === 401) {
          dispatch(clearCredentials())
          toast.info('Your session has expired')
          navigate('/login')
          return
        }
        if (!response.ok) throw new Error(data.message || 'Logout request failed')
        toast.success(data.message || 'Logout successful')
      } else {
        toast.success('Logout successful')
      }
    } catch {
      toast.error('Could not contact the server, but you have been logged out locally')
    } finally {
      dispatch(clearCredentials())
      dispatch(clearCart())
    }
  }

  return (
    <header className="border-b bg-background">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4" aria-label="Main navigation">
        <NavLink to="/" className="text-xl font-bold tracking-tight">
          e-Kart
        </NavLink>

        <div className="flex items-center gap-1 sm:gap-2">
          {links.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          {isAuthenticated && <NavLink to="/cart" aria-label={`Cart with ${cartCount} items`} className="relative ml-1 rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><ShoppingCart className="size-5" /><span className="absolute -right-1 -top-1 flex min-w-4 items-center justify-center rounded-full bg-[#d90072] px-1 text-[10px] font-bold leading-4 text-white">{cartCount}</span></NavLink>}
          {isAuthenticated && <NavLink to="/orders" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Orders</NavLink>}
          {user?.role === 'admin' && <NavLink to="/dashboard" className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Dashboard</NavLink>}
          {isAuthenticated ? <>
            <NavLink to="/profile" className="ml-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Profile</NavLink>
            <button type="button" onClick={handleLogout} className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Log out</button>
          </> : <>
            <NavLink to="/login" className="ml-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Log in</NavLink>
            <NavLink to="/signup" className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/80">Sign up</NavLink>
          </>}
        </div>
      </nav>
    </header>
  )
}

export default Navbar

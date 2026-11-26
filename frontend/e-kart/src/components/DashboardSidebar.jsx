import { BarChart3, LayoutDashboard, Package, ShoppingBag, Users } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const items = [
  { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Add / manage products', to: '/dashboard/products', icon: Package },
  { label: 'Orders', to: '/dashboard/orders', icon: ShoppingBag },
  { label: 'Users', to: '/dashboard/users', icon: Users },
  { label: 'User addresses', to: '/dashboard/addresses', icon: Users },
  { label: 'Analytics', to: '/dashboard/analytics', icon: BarChart3 },
]

const DashboardSidebar = () => <aside className="h-fit rounded-xl border bg-card p-3 md:sticky md:top-6"><p className="px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Management</p><nav aria-label="Dashboard navigation" className="grid gap-1 sm:grid-cols-5 md:grid-cols-1">{items.map(({ label, to, icon: Icon }) => <NavLink key={to} to={to} end={to === '/dashboard'} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}><Icon className="size-4" />{label}</NavLink>)}</nav></aside>

export default DashboardSidebar

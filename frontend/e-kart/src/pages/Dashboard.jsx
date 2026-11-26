import { useEffect, useState } from 'react'
import { BarChart3, Package, ShoppingBag, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useSelector } from 'react-redux'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getOrderStats } from '@/lib/api'

const Dashboard = () => {
  const { accessToken } = useSelector((state) => state.auth); const [stats, setStats] = useState({ sales: 0, orders: 0, customers: 0 })
  useEffect(() => { getOrderStats(accessToken).then(setStats).catch((error) => toast.error(error.message)) }, [accessToken])
  const cards = [{ label: 'Total sales', value: `₹${Number(stats.sales).toLocaleString('en-IN')}`, icon: BarChart3 }, { label: 'Orders', value: stats.orders, icon: ShoppingBag }, { label: 'Customers', value: stats.customers, icon: Users }, { label: 'Products', value: stats.products, icon: Package }]
  return <section><div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#9d4d68]">Admin area</p><h1 className="mt-2 text-4xl font-bold tracking-tight">Overview</h1><p className="mt-2 text-muted-foreground">Sales and store performance at a glance.</p></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{cards.map(({ label, value, icon: Icon }) => <Card key={label}><CardHeader className="flex-row items-center justify-between pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle><Icon className="size-4 text-[#d90072]" /></CardHeader><CardContent><p className="text-2xl font-bold">{value}</p></CardContent></Card>)}</div></section>
}
export default Dashboard

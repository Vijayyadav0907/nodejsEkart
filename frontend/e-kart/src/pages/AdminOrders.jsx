import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useSelector } from 'react-redux'
import { getAllOrders } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'

const AdminOrders = () => { const { accessToken } = useSelector((state) => state.auth); const [orders, setOrders] = useState([]); useEffect(() => { getAllOrders(accessToken).then(setOrders).catch((error) => toast.error(error.message)) }, [accessToken]); return <main><h1 className="mb-6 text-3xl font-bold">Orders</h1><div className="grid gap-4">{orders.map((order) => <Card key={order._id}><CardContent className="grid gap-3 p-5 md:grid-cols-[1fr_1fr_auto]"><div><p className="font-semibold">Order #{order._id.slice(-8).toUpperCase()}</p><p className="text-sm text-muted-foreground">{order.userId?.firstName} {order.userId?.lastName} · {order.userId?.email}</p><p className="mt-1 text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p></div><p className="text-sm text-muted-foreground">{order.items.map((item) => `${item.productName} × ${item.quantity}`).join(', ')}</p><div className="text-right"><p className="font-bold">₹{Number(order.totalAmount).toLocaleString('en-IN')}</p><p className="text-sm capitalize text-muted-foreground">{order.paymentStatus} · {order.status}</p></div></CardContent></Card>)}</div></main> }
export default AdminOrders

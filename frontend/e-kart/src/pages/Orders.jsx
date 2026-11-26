import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { getMyOrders } from '@/lib/api'

const Orders = () => {
  const { accessToken } = useSelector((state) => state.auth)
  const [orders, setOrders] = useState([])
  useEffect(() => { getMyOrders(accessToken).then(setOrders).catch((error) => toast.error(error.message)) }, [accessToken])
  return <main className="mx-auto w-full max-w-5xl px-6 py-10"><h1 className="mb-8 text-4xl font-bold">My orders</h1>{!orders.length ? <Card><CardContent className="p-8 text-center"><p className="text-muted-foreground">You have no orders yet.</p><Link to="/products" className="mt-4 inline-block font-semibold underline">Shop products</Link></CardContent></Card> : <div className="grid gap-4">{orders.map((order) => <Card key={order._id}><CardContent className="p-5"><div className="flex flex-wrap justify-between gap-3"><div><p className="font-semibold">Order #{order._id.slice(-8).toUpperCase()}</p><p className="text-sm text-muted-foreground">{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p></div><div className="text-right"><p className="text-lg font-bold">₹{Number(order.totalAmount).toLocaleString('en-IN')}</p><p className="text-sm capitalize text-muted-foreground">{order.paymentStatus} · {order.status}</p></div></div><div className="mt-4 border-t pt-4 text-sm text-muted-foreground">{order.items.map((item) => <p key={`${order._id}-${item.productId}`}>{item.productName} × {item.quantity}</p>)}</div></CardContent></Card>)}</div>}</main>
}
export default Orders

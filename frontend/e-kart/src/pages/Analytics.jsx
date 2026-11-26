import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getAnalytics } from '@/lib/api'

const Analytics = () => {
  const { accessToken } = useSelector((state) => state.auth)
  const [data, setData] = useState({ dailySales: [], categorySales: [], paymentSummary: [] })
  useEffect(() => { getAnalytics(accessToken).then(setData).catch((error) => toast.error(error.message)) }, [accessToken])
  return <section><div className="mb-8"><h1 className="text-4xl font-bold">Analytics</h1><p className="mt-2 text-muted-foreground">Sales, order volume, categories, and payment performance.</p></div><div className="grid gap-5 lg:grid-cols-2"><Card><CardHeader><CardTitle>Sales by day</CardTitle></CardHeader><CardContent className="space-y-3">{data.dailySales.length ? data.dailySales.map((row) => <div key={row._id} className="flex justify-between border-b pb-2 text-sm"><span>{row._id} · {row.orders} order(s)</span><strong>₹{Number(row.sales).toLocaleString('en-IN')}</strong></div>) : <p className="text-sm text-muted-foreground">No paid sales yet.</p>}</CardContent></Card><Card><CardHeader><CardTitle>Sales by category</CardTitle></CardHeader><CardContent className="space-y-3">{data.categorySales.map((row) => <div key={row._id} className="flex justify-between border-b pb-2 text-sm"><span>{row._id} · {row.quantity} item(s)</span><strong>₹{Number(row.sales).toLocaleString('en-IN')}</strong></div>)}</CardContent></Card><Card><CardHeader><CardTitle>Payment summary</CardTitle></CardHeader><CardContent className="grid gap-3 sm:grid-cols-3">{data.paymentSummary.map((row) => <div key={row._id} className="rounded-lg bg-muted p-4"><p className="text-sm capitalize text-muted-foreground">{row._id || 'unknown'}</p><p className="mt-1 text-2xl font-bold">{row.count}</p><p className="text-sm">₹{Number(row.amount).toLocaleString('en-IN')}</p></div>)}</CardContent></Card></div></section>
}
export default Analytics

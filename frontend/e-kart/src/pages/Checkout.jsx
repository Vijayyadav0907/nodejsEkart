import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { clearCart } from '@/store/cartSlice'
import { getAddresses, markPaymentFailed, placeOrder, saveAddress, verifyPayment } from '@/lib/api'

const emptyAddress = { label: 'Home', fullName: '', phoneNo: '', address: '', city: '', zipCode: '' }

const Checkout = () => {
  const { accessToken } = useSelector((state) => state.auth)
  const items = useSelector((state) => state.cart.items)
  const dispatch = useDispatch(); const navigate = useNavigate()
  const [addresses, setAddresses] = useState([]); const [selectedId, setSelectedId] = useState(''); const [form, setForm] = useState(emptyAddress); const [saving, setSaving] = useState(false)
  useEffect(() => { getAddresses(accessToken).then((list) => { setAddresses(list); const savedId = localStorage.getItem('e-kart-selected-address'); setSelectedId(list.find((item) => item._id === savedId)?._id || list.find((item) => item.isDefault)?._id || list[0]?._id || '') }).catch((error) => toast.error(error.message)) }, [accessToken])
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const addNewAddress = async (event) => { event.preventDefault(); setSaving(true); try { const data = await saveAddress(accessToken, form); setAddresses((current) => [...current, data.address]); setSelectedId(data.address._id); setForm(emptyAddress); toast.success('Address saved') } catch (error) { toast.error(error.message) } finally { setSaving(false) } }
  const submit = async () => {
    if (!selectedId) { toast.error('Select or save a delivery address'); return }
    setSaving(true)
    try {
      const data = await placeOrder(accessToken, selectedId)
      if (!window.Razorpay) throw new Error('Razorpay checkout is not available. Please refresh and try again.')
      let paymentHandled = false
      const checkout = new window.Razorpay({ key: data.razorpay.keyId, amount: data.razorpay.amount, currency: data.razorpay.currency, name: 'e-Kart', description: 'Order payment', order_id: data.razorpay.orderId, prefill: { name: data.order.deliveryAddress?.fullName, contact: data.order.deliveryAddress?.phoneNo }, handler: async (response) => { paymentHandled = true; try { await verifyPayment(accessToken, response); dispatch(clearCart()); toast.success('Payment successful'); navigate('/orders') } catch (error) { toast.error(error.message); navigate('/orders') } }, modal: { ondismiss: async () => { if (paymentHandled) return; await markPaymentFailed(accessToken, data.razorpay.orderId).catch(() => {}); setSaving(false); toast.info('Payment cancelled. Your cart is still saved.') } } })
      checkout.on('payment.failed', async () => { paymentHandled = true; await markPaymentFailed(accessToken, data.razorpay.orderId).catch(() => {}); setSaving(false); toast.error('Payment failed. Please try again.') })
      checkout.open()
    } catch (error) { toast.error(error.message); setSaving(false) }
  }
  return <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[minmax(0,1fr)_320px]"><section className="min-w-0"><div className="mb-8"><p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#9d4d68]">Checkout</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">Choose delivery address</h1></div><div className="space-y-3">{addresses.map((address) => <label key={address._id} className={`block cursor-pointer rounded-xl border p-4 ${selectedId === address._id ? 'border-primary ring-2 ring-primary/20' : ''}`}><input type="radio" name="address" value={address._id} checked={selectedId === address._id} onChange={(event) => setSelectedId(event.target.value)} className="mr-3" /><span className="font-semibold">{address.label}</span><p className="mt-2 pl-6 text-sm text-muted-foreground">{address.fullName} · {address.phoneNo}<br />{address.address}, {address.city} - {address.zipCode}</p></label>)}</div><Card className="mt-6"><CardHeader><CardTitle>Add a new address</CardTitle></CardHeader><CardContent><form onSubmit={addNewAddress} className="grid gap-4 sm:grid-cols-2">{Object.keys(emptyAddress).map((field) => <div key={field} className={field === 'address' ? 'sm:col-span-2' : ''}><Label htmlFor={`checkout-${field}`}>{field === 'phoneNo' ? 'Phone number' : field === 'zipCode' ? 'ZIP code' : field[0].toUpperCase() + field.slice(1)}</Label><Input id={`checkout-${field}`} name={field} value={form[field]} onChange={update} className="mt-1.5" required /></div>)}<Button type="submit" disabled={saving} className="sm:col-span-2">{saving ? 'Saving...' : 'Save address'}</Button></form></CardContent></Card></section><Card className="h-fit"><CardContent className="p-5"><h2 className="font-semibold">Order total</h2><p className="mt-4 text-2xl font-bold">₹{items.reduce((sum, item) => sum + Number(item.productId?.productPrice || 0) * item.quantity, 0).toLocaleString('en-IN')}</p><Button className="mt-5 w-full" onClick={submit} disabled={saving || !items.length}>Place order</Button><Link to="/cart" className="mt-3 block text-center text-sm text-muted-foreground hover:text-foreground">Back to cart</Link></CardContent></Card></main>
}
export default Checkout

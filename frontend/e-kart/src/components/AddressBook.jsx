import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useSelector } from 'react-redux'
import { getAddresses, saveAddress } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const emptyAddress = { label: 'Home', fullName: '', phoneNo: '', address: '', city: '', zipCode: '' }

const AddressBook = ({ onSelected }) => {
  const { accessToken } = useSelector((state) => state.auth)
  const [addresses, setAddresses] = useState([]); const [selectedId, setSelectedId] = useState(localStorage.getItem('e-kart-selected-address') || ''); const [form, setForm] = useState(emptyAddress); const [showForm, setShowForm] = useState(false); const [saving, setSaving] = useState(false)
  const selectedIdRef = useRef(selectedId)
  const onSelectedRef = useRef(onSelected)
  useEffect(() => { onSelectedRef.current = onSelected }, [onSelected])
  useEffect(() => {
    let active = true
    getAddresses(accessToken).then((list) => {
      if (!active) return
      setAddresses(list)
      const selected = list.find((item) => item._id === selectedIdRef.current) || list.find((item) => item.isDefault) || list[0]
      if (selected) {
        selectedIdRef.current = selected._id
        setSelectedId(selected._id)
        localStorage.setItem('e-kart-selected-address', selected._id)
        onSelectedRef.current?.(selected._id)
      }
    }).catch((error) => {
      if (active) toast.error(error.message)
    })
    return () => { active = false }
  }, [accessToken])
  const select = (id) => { selectedIdRef.current = id; setSelectedId(id); localStorage.setItem('e-kart-selected-address', id); onSelectedRef.current?.(id) }
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async (event) => { event.preventDefault(); setSaving(true); try { const data = await saveAddress(accessToken, form); setAddresses((current) => [...current, data.address]); select(data.address._id); setForm(emptyAddress); setShowForm(false); toast.success('Address saved') } catch (error) { toast.error(error.message) } finally { setSaving(false) } }
  return <section className="space-y-4"><div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9d4d68]">Delivery</p><h2 className="mt-1 text-xl font-bold">Select a delivery address</h2></div>{addresses.length ? <div className="grid gap-3 sm:grid-cols-2">{addresses.map((address) => <label key={address._id} className={`block cursor-pointer rounded-xl border p-4 ${selectedId === address._id ? 'border-primary ring-2 ring-primary/20' : ''}`}><input type="radio" name="cart-address" checked={selectedId === address._id} onChange={() => select(address._id)} className="mr-2" /><span className="font-semibold">{address.label}</span><p className="mt-2 text-sm text-muted-foreground">{address.fullName} · {address.phoneNo}<br />{address.address}, {address.city} - {address.zipCode}</p></label>)}</div> : <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No saved addresses yet. Add one below.</p>}<Button type="button" variant="outline" onClick={() => setShowForm((current) => !current)}><Plus />{showForm ? 'Close address form' : 'Add another address'}</Button>{showForm && <Card><CardHeader><CardTitle>New delivery address</CardTitle></CardHeader><CardContent><form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">{Object.keys(emptyAddress).map((field) => <div key={field} className={field === 'address' ? 'sm:col-span-2' : ''}><Label htmlFor={`cart-${field}`}>{field === 'phoneNo' ? 'Phone number' : field === 'zipCode' ? 'ZIP code' : field[0].toUpperCase() + field.slice(1)}</Label><Input id={`cart-${field}`} name={field} value={form[field]} onChange={update} className="mt-1.5" required /></div>)}<Button type="submit" disabled={saving} className="sm:col-span-2">{saving ? 'Saving...' : 'Save address'}</Button></form></CardContent></Card>}</section>
}

export default AddressBook

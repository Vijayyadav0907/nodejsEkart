import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useSelector } from 'react-redux'
import { getAllAddresses } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'

const AdminAddresses = () => { const { accessToken } = useSelector((state) => state.auth); const [addresses, setAddresses] = useState([]); useEffect(() => { getAllAddresses(accessToken).then(setAddresses).catch((error) => toast.error(error.message)) }, [accessToken]); return <main className="mx-auto w-full max-w-7xl px-6 py-10"><h1 className="mb-6 text-3xl font-bold">Saved user addresses</h1><div className="grid gap-4 md:grid-cols-2">{addresses.map((address) => <Card key={address._id}><CardContent className="p-5"><p className="font-semibold">{address.label} · {address.userId?.firstName} {address.userId?.lastName}</p><p className="mt-1 text-sm text-muted-foreground">{address.userId?.email}</p><p className="mt-3 text-sm">{address.fullName} · {address.phoneNo}<br />{address.address}, {address.city} - {address.zipCode}</p></CardContent></Card>)}</div></main> }
export default AdminAddresses

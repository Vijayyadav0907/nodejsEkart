import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useSelector } from 'react-redux'
import { getAllUsers } from '@/lib/api'
import { Card, CardContent } from '@/components/ui/card'

const AdminUsers = () => { const { accessToken } = useSelector((state) => state.auth); const [users, setUsers] = useState([]); useEffect(() => { getAllUsers(accessToken).then(setUsers).catch((error) => toast.error(error.message)) }, [accessToken]); return <main className="mx-auto w-full max-w-7xl px-6 py-10"><h1 className="mb-6 text-3xl font-bold">Users and addresses</h1><div className="grid gap-4">{users.map((user) => <Card key={user._id}><CardContent className="grid gap-4 p-5 md:grid-cols-[1fr_2fr]"><div><h2 className="font-semibold">{user.firstName} {user.lastName}</h2><p className="text-sm text-muted-foreground">{user.email}</p><p className="mt-2 text-xs uppercase text-muted-foreground">{user.role}</p></div><div className="text-sm"><p className="font-medium">Delivery address</p><p className="mt-1 text-muted-foreground">{user.address ? `${user.address}, ${user.city || ''} - ${user.zipCode || ''}` : 'No profile address saved'}</p><p className="mt-1 text-muted-foreground">{user.phoneNo || 'No phone number'}</p></div></CardContent></Card>)}</div></main> }
export default AdminUsers

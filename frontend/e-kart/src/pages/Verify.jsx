import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getApiUrl } from '@/lib/api'

const Verify = () => {
  const { token } = useParams()
  const navigate = useNavigate()
  const [status, setStatus] = useState('Verifying your email...')
  const [verified, setVerified] = useState(false)

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setStatus('The verification link is invalid.')
        toast.error('Invalid verification link')
        return
      }

      try {
        const response = await fetch(getApiUrl('/users/verify'), {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Email verification failed')
        }

        setVerified(true)
        setStatus(data.message || 'Email verified successfully')
        toast.success(data.message || 'Email verified successfully')
      } catch (error) {
        setStatus(error.message || 'Email verification failed')
        toast.error(error.message || 'Email verification failed')
      }
    }

    verifyEmail()
  }, [token])

  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-[#fff0f8] px-4 py-10">
      <Card className="w-full max-w-md bg-white text-center">
        <CardHeader><CardTitle>{verified ? 'Email verified' : 'Email verification'}</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <p className="text-muted-foreground">{status}</p>
          {verified && <Button onClick={() => navigate('/login')} className="bg-[#171717]">Continue to login</Button>}
          {!verified && <Link to="/login" className="block text-sm underline">Back to login</Link>}
        </CardContent>
      </Card>
    </main>
  )
}

export default Verify

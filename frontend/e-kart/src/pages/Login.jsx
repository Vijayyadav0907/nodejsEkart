import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useDispatch } from 'react-redux'
import { setCredentials } from '@/store/authSlice'
import { getApiUrl } from '@/lib/api'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const Login = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '' })
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previousData) => ({ ...previousData, [name]: value }))
  }

  const submitHandler = async (event) => {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await fetch(getApiUrl('/users/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await response.json()

      if (!response.ok) throw new Error(data.message || 'Unable to login')

      const user = {
        _id: data.user?._id,
        firstName: data.user?.firstName,
        lastName: data.user?.lastName,
        email: data.user?.email,
        role: data.user?.role,
        isVerified: data.user?.isVerified,
        profilePicUrl: data.user?.profilePicUrl,
        phoneNo: data.user?.phoneNo,
        address: data.user?.address,
        city: data.user?.city,
        zipCode: data.user?.zipCode,
      }
      dispatch(setCredentials({ user, accessToken: data.accessToken, refreshToken: data.refreshToken }))

      toast.success(data.message || 'Login successful')
      navigate('/')
    } catch (error) {
      toast.error(error.message || 'Unable to login')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-[#fff0f8] px-4 py-10 sm:px-6">
      <Card className="w-full max-w-md border-black/10 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
        <CardHeader className="gap-1 px-6 pt-7 sm:px-8">
          <CardTitle className="text-xl font-semibold tracking-tight">Welcome back</CardTitle>
          <CardDescription>Enter your details below to login to your account</CardDescription>
        </CardHeader>
        <CardContent className="px-6 sm:px-8">
          <form id="login-form" className="space-y-5" onSubmit={submitHandler}>
            <div className="grid gap-2">
              <Label htmlFor="login-email">Email</Label>
              <Input id="login-email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="rohitsingh@example.com" autoComplete="email" required className="h-10 bg-[#f1f5ff]" />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-foreground hover:underline">Forgot password?</Link>
              </div>
              <div className="relative">
                <Input id="login-password" name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleChange} autoComplete="current-password" required className="h-10 pr-10" />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex-col gap-4 border-0 bg-transparent px-6 pb-7 pt-1 sm:px-8">
          <Button type="submit" form="login-form" disabled={loading} className="h-10 w-full bg-[#171717] font-semibold hover:bg-black">
            {loading ? 'Logging in...' : 'Login'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">Don&apos;t have an account?{' '}<Link to="/signup" className="font-medium text-[#9d4d68] hover:underline">Signup</Link></p>
        </CardFooter>
      </Card>
    </main>
  )
}

export default Login

import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { getApiUrl } from '@/lib/api'

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  })

  const handleChange = (e)=>{
    const {name, value} = e.target;
    setFormData((prevData)=>({
      ...prevData,
      [name]: value
    }))
  }

  const submitHandler = async (e) =>{
    e.preventDefault();
    setLoading(true)

    try{
      const resposne = await fetch(getApiUrl('/users/register'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await resposne.json();

      if (!resposne.ok) {
        throw new Error(data.message || 'Failed to sign up');
      }

      toast.success(data.message || 'Registration successful')
      setFormData({ firstName: '', lastName: '', email: '', password: '' })

    }catch(error){
      toast.error(error.message || 'Unable to sign up')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-73px)] items-center justify-center bg-[#fff0f8] px-4 py-10 sm:px-6">
      <Card className="w-full max-w-md border-black/10 bg-white shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
        <CardHeader className="gap-1 px-6 pt-7 sm:px-8">
          <CardTitle className="text-xl font-semibold tracking-tight">Create your account</CardTitle>
          <CardDescription>Enter your details below to create your account</CardDescription>
        </CardHeader>
        <CardContent className="px-6 sm:px-8">

            <form id="signup-form" className="space-y-5" onSubmit={submitHandler}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="grid gap-2"><Label htmlFor="first-name">First Name</Label><Input id="first-name" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="Rohit" autoComplete="given-name" required className="h-10 bg-[#f1f5ff]" /></div>
              <div className="grid gap-2"><Label htmlFor="last-name">Last Name</Label><Input id="last-name" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Singh" autoComplete="family-name" required className="h-10 bg-[#f1f5ff]" /></div>
            </div>
            <div className="grid gap-2"><Label htmlFor="signup-email">Email</Label><Input id="signup-email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="rohitsingh@example.com" autoComplete="email" required className="h-10 bg-[#f1f5ff]" /></div>
            <div className="grid gap-2">
              <Label htmlFor="signup-password">Password</Label>
              <div className="relative">
                <Input id="signup-password" name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleChange} placeholder="Create a password" autoComplete="new-password" minLength={6} required className="h-10 bg-white pr-10" />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
              <p className="text-xs text-muted-foreground">Use at least 6 characters.</p>
            </div>
            </form>
        </CardContent>
        <CardFooter className="flex-col gap-4 border-0 bg-transparent px-6 pb-7 pt-1 sm:px-8">
          <Button type="submit" form="signup-form" disabled={loading} className="h-10 w-full bg-[#171717] font-semibold hover:bg-black">
            {loading ? 'Signing up...' : 'Signup'}
          </Button>
          <p className="text-center text-sm text-muted-foreground">Already have an account?{' '}<Link to="/login" className="font-medium text-[#9d4d68] hover:underline">Login</Link></p>
        </CardFooter>
      </Card>
    </main>
  )
}

export default Signup

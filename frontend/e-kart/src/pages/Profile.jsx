import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'sonner'
import { Camera, CheckCircle2, Pencil, Save, X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { clearCredentials, updateUser } from '@/store/authSlice'

const editableFields = ['firstName', 'lastName', 'phoneNo', 'address', 'city', 'zipCode']

const getFormData = (user) => editableFields.reduce((fields, field) => {
  fields[field] = user[field] || ''
  return fields
}, {})

const Profile = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user, accessToken } = useSelector((state) => state.auth)
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [formData, setFormData] = useState({})
  const [originalData, setOriginalData] = useState({})
  const [selectedFile, setSelectedFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  useEffect(() => {
    if (user) {
      const values = getFormData(user)
      setFormData(values)
      setOriginalData(values)
      setImagePreview(user.profilePicUrl || '')
    }
  }, [user])

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="text-2xl font-bold">Please log in to view your profile.</h1>
        <Link to="/login" className="mt-5 inline-block rounded-md bg-[#171717] px-5 py-3 text-sm font-semibold text-white">Go to login</Link>
      </main>
    )
  }

  const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`.toUpperCase()

  const startEditing = () => {
    const values = getFormData(user)
    setFormData(values)
    setOriginalData(values)
    setSelectedFile(null)
    setImagePreview(user.profilePicUrl || '')
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setFormData(getFormData(user))
    setSelectedFile(null)
    setImagePreview(user.profilePicUrl || '')
    setIsEditing(false)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
  }

  const handleImageChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      return
    }

    setSelectedFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    const changedFields = editableFields.filter((field) => formData[field] !== originalData[field])

    if (!changedFields.length && !selectedFile) {
      toast.info('No changes to save')
      return
    }

    const payload = new FormData()
    changedFields.forEach((field) => payload.append(field, formData[field]))
    if (selectedFile) payload.append('file', selectedFile)

    setIsSaving(true)
    try {
      const response = await fetch(`http://localhost:5000/api/v1/users/update/${user._id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${accessToken}` },
        body: payload,
      })
      const data = await response.json()
      if (response.status === 401) {
        dispatch(clearCredentials())
        toast.error(data.message || 'Your session has expired. Please log in again.')
        navigate('/login')
        return
      }
      if (!response.ok) throw new Error(data.message || 'Unable to update profile')

      dispatch(updateUser(data.user))
      setIsEditing(false)
      setSelectedFile(null)
      toast.success(data.message || 'Profile updated successfully')
    } catch (error) {
      toast.error(error.message || 'Unable to update profile')
    } finally {
      setIsSaving(false)
    }
  }

  const resendVerificationEmail = async () => {
    setIsResending(true)
    try {
      const response = await fetch('http://localhost:5000/api/v1/users/reVerify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to resend verification email')
      toast.success(data.message || 'Verification email sent successfully')
    } catch (error) {
      toast.error(error.message || 'Unable to resend verification email')
    } finally {
      setIsResending(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#9d4d68]">Your account</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Update Profile</h1>
      </div>

      <Card className="overflow-hidden border-black/10 shadow-sm">
        <CardHeader className="flex-row items-center justify-between border-b bg-white px-6 py-4">
          <CardTitle className="text-lg">Profile details</CardTitle>
          {!isEditing && <Button type="button" onClick={startEditing} className="bg-[#171717] hover:bg-black"><Pencil size={16} />Edit</Button>}
        </CardHeader>

        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            <div className="relative flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#9d005b] bg-[#f1f1f1] text-3xl font-bold text-[#9d4d68]">
              {imagePreview ? <img src={imagePreview} alt={`${user.firstName} ${user.lastName}`} className="size-full object-cover" /> : initials}
              {isEditing && <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/50 text-white"><Camera size={24} /><span className="sr-only">Change profile picture</span><input type="file" accept="image/*" onChange={handleImageChange} className="sr-only" /></label>}
            </div>
            <div className="text-center sm:pt-3 sm:text-left"><h2 className="text-xl font-semibold">{user.firstName} {user.lastName}</h2><p className="mt-1 text-sm text-muted-foreground">{user.email}</p>{user.isVerified ? <p className="mt-2 flex items-center justify-center gap-1 text-sm text-green-600 sm:justify-start"><CheckCircle2 size={15} />Verified account</p> : <div className="mt-2"><p className="text-sm text-amber-600">Email not verified</p><Button type="button" variant="link" disabled={isResending} onClick={resendVerificationEmail} className="h-auto px-0 text-[#9d4d68]">{isResending ? 'Sending...' : 'Resend verification email'}</Button></div>}</div>
          </div>

          {isEditing ? (
            <form onSubmit={saveProfile} className="mt-8 grid gap-4 sm:grid-cols-2">
              <ProfileInput label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} required />
              <ProfileInput label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} required />
              <ProfileInput label="Email" value={user.email} disabled />
              <ProfileInput label="Phone Number" name="phoneNo" value={formData.phoneNo} onChange={handleChange} />
              <div className="sm:col-span-2"><ProfileInput label="Address" name="address" value={formData.address} onChange={handleChange} /></div>
              <ProfileInput label="City" name="city" value={formData.city} onChange={handleChange} />
              <ProfileInput label="Zip Code" name="zipCode" value={formData.zipCode} onChange={handleChange} />
              <div className="flex gap-3 pt-2 sm:col-span-2"><Button type="submit" disabled={isSaving} className="flex-1 bg-[#d90072] hover:bg-[#b80060]"><Save size={16} />{isSaving ? 'Updating...' : 'Update Profile'}</Button><Button type="button" variant="outline" onClick={cancelEditing}><X size={16} />Cancel</Button></div>
            </form>
          ) : (
            <div className="mt-8 grid gap-x-8 gap-y-5 border-t pt-6 sm:grid-cols-2">
              <ProfileValue label="Phone Number" value={user.phoneNo} />
              <ProfileValue label="City" value={user.city} />
              <div className="sm:col-span-2"><ProfileValue label="Address" value={user.address} /></div>
              <ProfileValue label="Zip Code" value={user.zipCode} />
              <ProfileValue label="Account Type" value={user.role || 'user'} />
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  )
}

const ProfileInput = ({ label, name, value, onChange, ...props }) => <div><Label htmlFor={name}>{label}</Label><Input id={name} name={name} value={value} onChange={onChange} className="mt-1.5" {...props} /></div>
const ProfileValue = ({ label, value }) => <div><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p><p className="mt-1 font-medium">{value || 'Not added'}</p></div>

export default Profile

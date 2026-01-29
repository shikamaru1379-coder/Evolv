import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Spinner } from '@/components/ui/Spinner'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { toast } from '@/store/toastStore'
import { Eye, EyeOff } from 'lucide-react'

export default function Register() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user',
    specialization: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const { register, isLoading, error } = useAuthStore()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      toast.error('Error', 'Passwords do not match')
      return
    }

    if (formData.password.length < 6) {
      toast.error('Error', 'Password must be at least 6 characters')
      return
    }

    const result = await register({
      full_name: formData.full_name,
      email: formData.email,
      password: formData.password,
      role: formData.role,
      specialization: formData.role === 'instructor' ? formData.specialization : null,
    })

    if (result.success) {
      toast.success('Welcome to Evolv!', 'Your account has been created successfully.')
      navigate('/feed')
    } else {
      toast.error('Registration failed', result.error)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="heading-2 text-primary-900 mb-2">Create account</h2>
        <p className="body-default text-muted-foreground">
          Join Evolv and start your wellness journey
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="full_name">Full Name</Label>
          <Input
            id="full_name"
            name="full_name"
            type="text"
            placeholder="John Doe"
            value={formData.full_name}
            onChange={handleChange}
            required
            data-testid="register-name"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={formData.email}
            onChange={handleChange}
            required
            data-testid="register-email"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="role">Account Type</Label>
          <Select
            value={formData.role}
            onValueChange={(value) => setFormData({ ...formData, role: value })}
          >
            <SelectTrigger data-testid="register-role">
              <SelectValue placeholder="Select account type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="user">Wellness Seeker</SelectItem>
              <SelectItem value="instructor">Certified Instructor</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {formData.role === 'instructor' && (
          <div className="space-y-2">
            <Label htmlFor="specialization">Specialization</Label>
            <Select
              value={formData.specialization}
              onValueChange={(value) => setFormData({ ...formData, specialization: value })}
            >
              <SelectTrigger data-testid="register-specialization">
                <SelectValue placeholder="Select your specialization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yoga">Yoga Instructor</SelectItem>
                <SelectItem value="nutrition">Nutritionist</SelectItem>
                <SelectItem value="fitness">Fitness Coach</SelectItem>
                <SelectItem value="psychology">Psychologist</SelectItem>
                <SelectItem value="dermatology">Dermatologist</SelectItem>
                <SelectItem value="meditation">Meditation Guide</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
              data-testid="register-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            data-testid="register-confirm-password"
          />
        </div>

        {error && (
          <p className="text-sm text-destructive" data-testid="register-error">
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
          data-testid="register-submit"
        >
          {isLoading ? (
            <>
              <Spinner size="sm" className="mr-2" />
              Creating account...
            </>
          ) : (
            'Create account'
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-primary hover:underline"
          data-testid="login-link"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}

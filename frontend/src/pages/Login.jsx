import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Spinner } from '@/components/ui/Spinner'
import { toast } from '@/store/toastStore'
import { Eye, EyeOff, Play, Users } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const { login, loginDemo, isLoading, error } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    const result = await login(email, password)
    
    if (result.success) {
      toast.success('Welcome back!', 'You have successfully logged in.')
      navigate('/feed')
    } else {
      toast.error('Login failed', result.error)
    }
  }

  const handleDemoLogin = (role) => {
    loginDemo(role)
    toast.success('Demo Mode Active', `Logged in as demo ${role}. No backend required!`)
    navigate('/feed')
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="heading-2 text-primary-900 mb-2">Welcome back</h2>
        <p className="body-default text-muted-foreground">
          Enter your credentials to access your account
        </p>
      </div>

      {/* Demo Mode Buttons */}
      <div className="mb-8 p-4 bg-primary-50 rounded-2xl border border-primary-100">
        <p className="text-sm font-medium text-primary-800 mb-3">
          Try Demo Mode (No backend required)
        </p>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => handleDemoLogin('user')}
            data-testid="demo-user-login"
          >
            <Play className="h-4 w-4 mr-2" />
            Demo User
          </Button>
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => handleDemoLogin('instructor')}
            data-testid="demo-instructor-login"
          >
            <Users className="h-4 w-4 mr-2" />
            Demo Instructor
          </Button>
        </div>
      </div>

      <div className="relative mb-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">
            Or continue with email
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            data-testid="login-email"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="login-password"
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

        {error && (
          <p className="text-sm text-destructive" data-testid="login-error">
            {error}
          </p>
        )}

        <Button
          type="submit"
          className="w-full"
          disabled={isLoading}
          data-testid="login-submit"
        >
          {isLoading ? (
            <>
              <Spinner size="sm" className="mr-2" />
              Signing in...
            </>
          ) : (
            'Sign in'
          )}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-medium text-primary hover:underline"
          data-testid="register-link"
        >
          Create one
        </Link>
      </p>
    </div>
  )
}

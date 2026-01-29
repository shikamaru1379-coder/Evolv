import { Outlet, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Leaf } from 'lucide-react'

export default function AuthLayout() {
  const { isAuthenticated } = useAuthStore()

  if (isAuthenticated) {
    return <Navigate to="/feed" replace />
  }

  return (
    <div className="min-h-screen flex">
      {/* Left side - Brand */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-600 to-primary-800" />
        
        {/* Decorative elements */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-primary-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col justify-center px-12 lg:px-20">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-sm">
              <Leaf className="h-10 w-10 text-white" />
            </div>
            <span className="font-heading text-4xl font-semibold text-white">Evolv</span>
          </div>
          
          <h1 className="font-heading text-5xl font-semibold text-white mb-6 leading-tight">
            Your wellness journey,<br />
            <span className="text-secondary-300">reimagined.</span>
          </h1>
          
          <p className="text-white/80 text-lg max-w-md leading-relaxed">
            A focused, noise-free wellness ecosystem connecting you with certified 
            professionals and AI-driven support. No distractions. Just your goals.
          </p>
          
          <div className="mt-12 flex gap-8">
            <div>
              <p className="text-3xl font-heading font-semibold text-white">10K+</p>
              <p className="text-white/60 text-sm">Active Users</p>
            </div>
            <div>
              <p className="text-3xl font-heading font-semibold text-white">500+</p>
              <p className="text-white/60 text-sm">Certified Instructors</p>
            </div>
            <div>
              <p className="text-3xl font-heading font-semibold text-white">98%</p>
              <p className="text-white/60 text-sm">Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-12 justify-center">
            <div className="p-2.5 bg-primary rounded-xl">
              <Leaf className="h-8 w-8 text-white" />
            </div>
            <span className="font-heading text-3xl font-semibold text-primary">Evolv</span>
          </div>
          
          <Outlet />
        </div>
      </div>
    </div>
  )
}

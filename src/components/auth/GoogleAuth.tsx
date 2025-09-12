'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'

export function GoogleAuth() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { signInWithGoogle } = useAuth()

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError('')

    const { error } = await signInWithGoogle()

    if (error) {
      setError(error.message)
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md mx-auto">
        {/* Branding Section */}
        <div className="text-center mb-8 sm:mb-16">
          <div className="flex items-center justify-center gap-3 sm:gap-4 mb-6 sm:mb-8">
            <div className="w-12 h-12 sm:w-20 sm:h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl sm:rounded-3xl flex items-center justify-center shadow-xl sm:shadow-2xl">
              <span className="text-xl sm:text-3xl font-bold text-white">⚽</span>
            </div>
            <div>
              <h1 className="text-2xl sm:text-5xl font-bold bg-gradient-to-r from-blue-700 to-blue-800 bg-clip-text text-transparent">The Boys</h1>
              <p className="text-gray-500 text-sm sm:text-base font-medium">Futsal Team Management</p>
            </div>
          </div>
        </div>

        {/* Login Card */}
        <Card className="w-full bg-white border-2 border-gray-100 shadow-xl sm:shadow-2xl">
          <CardContent className="p-6 sm:p-12">
            <div className="text-center mb-6 sm:mb-10">
              <h2 className="text-xl sm:text-3xl font-bold text-gray-900 mb-2 sm:mb-3">Welcome Back</h2>
              <p className="text-gray-500 text-sm sm:text-lg">Sign in to continue to your dashboard</p>
            </div>

            <Button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-12 sm:h-16 text-sm sm:text-lg font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200 mb-6 sm:mb-8 rounded-lg sm:rounded-xl"
              size="lg"
            >
              {loading ? (
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="w-4 h-4 sm:w-6 sm:h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3 sm:gap-4">
                  <svg className="w-4 h-4 sm:w-6 sm:h-6" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  <span>Continue with Google</span>
                </div>
              )}
            </Button>

            {error && (
              <div className="text-red-500 text-xs sm:text-sm text-center p-3 sm:p-4 bg-red-50 rounded-lg sm:rounded-xl border border-red-200 mb-6 sm:mb-8">
                <div className="flex items-center justify-center gap-2">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span>{error}</span>
                </div>
              </div>
            )}

            <div className="text-center text-xs text-gray-400 space-y-2 sm:space-y-3">
              <p>By continuing, you agree to our</p>
              <div className="flex justify-center gap-3 sm:gap-4">
                <a href="#" className="text-blue-500 hover:text-blue-600 underline transition-colors">Terms of Service</a>
                <span>•</span>
                <a href="#" className="text-blue-500 hover:text-blue-600 underline transition-colors">Privacy Policy</a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

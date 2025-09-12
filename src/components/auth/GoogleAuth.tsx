'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { LogIn } from 'lucide-react'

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
    <div className="w-full max-w-lg mx-auto">
      <div className="text-center mb-12">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl">
          <span className="text-3xl font-bold text-white">⚽</span>
        </div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-700 to-blue-800 bg-clip-text text-transparent mb-3">The Boys</h1>
        <p className="text-gray-600 text-lg">Create polls, gather votes, and form balanced teams</p>
      </div>

      <Card className="bg-white/95 backdrop-blur-sm border border-gray-200 shadow-2xl">
        <CardContent className="pt-8 pb-8">
          <Button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full h-14 text-base font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg hover:shadow-xl transition-all duration-200"
            size="lg"
          >
            <LogIn className="mr-3 h-5 w-5" />
            {loading ? 'Signing in...' : 'Sign in with Google'}
          </Button>

          {error && (
            <div className="text-red-500 text-sm text-center mt-6 p-3 bg-red-50 rounded-lg">{error}</div>
          )}

          <div className="text-center text-xs text-gray-500 mt-6">
            <p>By signing in, you agree to our terms of service</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

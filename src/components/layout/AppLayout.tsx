'use client'

import { useState } from 'react'
import { Navbar } from './Navbar'
import { ProfileModal } from '@/components/auth/ProfileModal'

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const [showProfile, setShowProfile] = useState(false)

  return (
    <div className="min-h-screen bg-white">
      <Navbar onProfileClick={() => setShowProfile(true)} />
      <main className="container mx-auto px-4 py-8 bg-white">
        {children}
      </main>
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </div>
  )
}

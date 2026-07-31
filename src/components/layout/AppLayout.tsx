"use client";

import { useState } from "react";
import { Navbar } from "./Navbar";
import { ProfileModal } from "@/components/auth/ProfileModal";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const [showProfile, setShowProfile] = useState(false);

  return (
    <div className="min-h-screen">
      <Navbar onProfileClick={() => setShowProfile(true)} />
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
      <ProfileModal
        isOpen={showProfile}
        onClose={() => setShowProfile(false)}
      />
    </div>
  );
}

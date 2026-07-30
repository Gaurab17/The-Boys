"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { User, LogOut } from "lucide-react";

interface NavbarProps {
  onProfileClick: () => void;
}

export function Navbar({ onProfileClick }: NavbarProps) {
  const { user, signOut } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setIsMenuOpen(false);
  };

  const handleProfileClick = () => {
    onProfileClick();
    setIsMenuOpen(false);
  };

  if (!user) return null;

  return (
    <nav className="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-blue-700 shadow-lg">
              <span className="text-lg font-bold text-white">⚽</span>
            </div>
            <span className="bg-linear-to-r from-blue-700 to-blue-800 bg-clip-text text-xl font-bold text-transparent">
              The Boys
            </span>
          </div>

          <div className="flex items-center">
            <DropdownMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full transition-all duration-200 hover:bg-blue-50"
                >
                  <Avatar className="h-9 w-9 ring-2 ring-blue-200">
                    <AvatarImage
                      src={user.user_metadata?.avatar_url}
                      alt={user.email || "User"}
                    />
                    <AvatarFallback className="bg-linear-to-br from-blue-500 to-blue-600 font-semibold text-white">
                      {user.email?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-64 border border-gray-200 bg-white shadow-xl"
                align="end"
                forceMount
              >
                <div className="flex items-center gap-3 border-b border-gray-100 p-4">
                  <Avatar className="h-10 w-10 ring-2 ring-blue-200">
                    <AvatarImage
                      src={user.user_metadata?.avatar_url}
                      alt={user.email || "User"}
                    />
                    <AvatarFallback className="bg-linear-to-br from-blue-500 to-blue-600 font-semibold text-white">
                      {user.email?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <p className="text-sm font-semibold text-gray-900">
                      {user.user_metadata?.full_name ||
                        user.email?.split("@")[0]}
                    </p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                </div>
                <DropdownMenuItem
                  onClick={handleProfileClick}
                  className="transition-colors hover:bg-blue-50"
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="text-red-600 transition-colors hover:bg-red-50 focus:text-red-600"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </nav>
  );
}

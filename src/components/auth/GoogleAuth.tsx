"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

export function GoogleAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { signInWithGoogle } = useAuth();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError("");

    const { error } = await signInWithGoogle();

    if (error) {
      setError(error.message);
    }

    setLoading(false);
  };

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-sm">
        {/* Branding Section */}
        <div className="mb-6 text-center sm:mb-10">
          <div className="mb-4 flex items-center justify-center gap-3 sm:mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 shadow-xl sm:h-16 sm:w-16">
              <span className="text-xl font-bold text-white sm:text-2xl">
                ⚽
              </span>
            </div>
            <div>
              <h1 className="bg-gradient-to-r from-blue-700 to-blue-800 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl">
                The Boys
              </h1>
              <p className="text-sm font-medium text-gray-500">
                Futsal Team Management
              </p>
            </div>
          </div>
        </div>

        {/* Login Card */}
        <Card className="w-full border-2 border-gray-100 bg-white shadow-xl">
          <CardContent className="p-6 sm:p-8">
            <div className="mb-6 text-center">
              <h2 className="mb-2 text-xl font-bold text-gray-900 sm:text-2xl">
                Welcome Back
              </h2>
              <p className="text-sm text-gray-500">
                Sign in to continue to your dashboard
              </p>
            </div>

            <Button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="mb-6 h-12 w-full rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:from-blue-700 hover:to-blue-800 hover:shadow-xl"
              size="lg"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  <span>Signing in...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  <span>Continue with Google</span>
                </div>
              )}
            </Button>

            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-3 text-center text-xs text-red-500">
                <div className="flex items-center justify-center gap-2">
                  <svg
                    className="h-3 w-3"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{error}</span>
                </div>
              </div>
            )}

            <div className="space-y-2 text-center text-xs text-gray-400">
              <p>By continuing, you agree to our</p>
              <div className="flex justify-center gap-3">
                <a
                  href="#"
                  className="text-blue-500 underline transition-colors hover:text-blue-600"
                >
                  Terms of Service
                </a>
                <span>•</span>
                <a
                  href="#"
                  className="text-blue-500 underline transition-colors hover:text-blue-600"
                >
                  Privacy Policy
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

"use client";

import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error", { digest: error.digest });
  }, [error]);

  return (
    <div className="py-20 text-center">
      <h1 className="text-xl font-semibold text-gray-900">
        Sessions could not be loaded
      </h1>
      <p className="mt-2 text-sm text-gray-600">
        Please try again. Your data has not been changed.
      </p>
      <Button className="mt-5" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}

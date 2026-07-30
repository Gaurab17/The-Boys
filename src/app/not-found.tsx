import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-xl font-semibold text-gray-900">Session not found</h1>
      <p className="mt-2 text-sm text-gray-600">
        It may have been deleted or archived.
      </p>
      <Button asChild className="mt-5">
        <Link href="/">Back to sessions</Link>
      </Button>
    </div>
  );
}

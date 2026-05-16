import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <h1 className="text-6xl font-bold text-primary">404</h1>
      <p className="mt-4 text-lg text-muted">This page is out for duck.</p>
      <Link href="/" className="mt-8">
        <Button variant="primary">Back to Home</Button>
      </Link>
    </div>
  );
}

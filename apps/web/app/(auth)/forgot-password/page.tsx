import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <p className="text-muted-foreground max-w-sm text-center text-sm">
        Password reset flow — coming in Phase 1 auth.
      </p>
      <Button asChild variant="outline">
        <Link href="/sign-in">Back to sign in</Link>
      </Button>
    </main>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="text-muted-foreground max-w-sm text-center text-sm">
        Auth module (Phase 1) will land here: email/password, Google, and SSO.
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button asChild variant="link" size="sm">
          <Link href="/forgot-password">Forgot password</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </main>
  );
}

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ForgotPasswordPage() {
  return (
    <>
      <div className="mb-8 lg:hidden">
        <p className="text-lg font-semibold tracking-tight">DS-Word</p>
        <p className="text-muted-foreground mt-1 text-sm">
          Reset your password
        </p>
      </div>
      <div className="mx-auto w-full max-w-sm space-y-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Forgot password
          </h1>
          <p className="text-muted-foreground text-sm">
            Password reset is planned for Phase 2. Use email sign-in or Google
            for now.
          </p>
        </div>
        <Link
          href="/sign-in"
          className={cn(buttonVariants({ variant: "outline" }), "w-full")}
        >
          Back to sign in
        </Link>
      </div>
    </>
  );
}

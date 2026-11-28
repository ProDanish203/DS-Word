import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <div className="max-w-lg space-y-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">DS-Word</h1>
        <p className="text-muted-foreground text-sm">
          Document workspace (setup complete). Auth and the editor ship in
          upcoming modules.
        </p>
      </div>
      <HomeActions />
    </main>
  );
}

function HomeActions() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button asChild variant="secondary">
        <Link href="/sign-in">Sign in (soon)</Link>
      </Button>
      <Button variant="outline" asChild>
        <a
          href={`${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1"}/health`}
          target="_blank"
          rel="noopener noreferrer"
        >
          API health
        </a>
      </Button>
    </div>
  );
}

export default function AuthRouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <aside className="hidden lg:flex">
        <div className="bg-primary text-primary-foreground flex w-full flex-col justify-center p-10 lg:p-14">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase opacity-80">
            DS-Word
          </p>
          <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">
            Your documents, organized
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed opacity-90">
            Create, share, and collaborate in a workspace built for clarity.
            Start with email, Google, or SSO when your team is ready.
          </p>
        </div>
      </aside>
      <main className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-16">
        {children}
      </main>
    </div>
  );
}

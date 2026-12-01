import { createFileRoute, Link } from "@tanstack/react-router";
import { SignedIn, SignedOut, SignIn, SignOutButton, UserButton } from "@clerk/tanstack-react-start";

export const Route = createFileRoute("/admin")({
  component: AdminLoginPage,
  head: () => ({
    meta: [
      { title: "Admin Sign In — Java Solar Solutions" },
      { name: "description", content: "Sign in to manage Java Solar Solutions projects and customer inquiries." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin Sign In — Java Solar Solutions" },
      { property: "og:description", content: "Private staff access for Java Solar Solutions." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

function AdminLoginPage() {
  return (
    <section className="px-6 py-20 lg:py-28">
      <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-8">
        <SignedOut>
          <h1 className="font-display text-2xl font-bold text-foreground">Staff Access</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with the authorized Java Solar Solutions account to manage projects and inquiries.
          </p>
          <div className="mt-6">
            <SignIn />
          </div>
        </SignedOut>

        <SignedIn>
          <div className="flex items-center justify-between gap-4">
            <h1 className="font-display text-2xl font-bold text-foreground">Staff Access</h1>
            <UserButton />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Admin access is limited to the verified account authorized for this site.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to="/dashboard" className="rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground">
              Open dashboard
            </Link>
            <SignOutButton>
              <button type="button" className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted">
                Sign out
              </button>
            </SignOutButton>
          </div>
        </SignedIn>

        <div className="mt-8 text-sm">
          <Link to="/" className="text-muted-foreground hover:text-accent">← Back to website</Link>
        </div>
      </div>
    </section>
  );
}
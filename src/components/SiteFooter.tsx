import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-outline/40 bg-surface-lowest">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="text-sm font-bold text-ink">
            Cynbit Blueprint Engine{" "}
            <span className="ml-2 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
              Working Prototype
            </span>
          </p>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-ink-muted">
            Full Stack Developer Intern task prototype improving conversion, interactive scoping,
            accessibility, and security headers for{" "}
            <a
              href="https://cynbit.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-2"
            >
              cynbit.in
            </a>
            . Website package rates reflect Cynbit&apos;s published Launch Offer (verified 29 Dec 2026);
            AI &amp; growth tiers are illustrative.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-ink-muted">
          <Link href="/" className="hover:text-primary">
            Blueprint Builder
          </Link>
          <Link href="/audit" className="hover:text-primary">
            Site Audit
          </Link>
          <Link href="/leads" className="hover:text-primary">
            Lead Pipeline
          </Link>
          <Link href="/api/health" className="hover:text-primary">
            API Health
          </Link>
        </div>
      </div>
    </footer>
  );
}

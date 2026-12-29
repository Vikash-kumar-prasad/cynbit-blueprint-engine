import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-24 text-center">
      <span className="rounded-full bg-primary/10 px-3 py-1 font-mono text-xs font-bold text-primary">
        HTTP 404
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-ink">Blueprint not found</h1>
      <p className="mt-2 text-sm text-ink-muted">
        The requested proposal reference doesn&apos;t exist or may have been cleared in this
        ephemeral serverless preview.
      </p>
      <Link
        href="/"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-primary-container"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Back to Blueprint Builder
      </Link>
    </div>
  );
}

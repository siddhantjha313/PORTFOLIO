import Link from "next/link";
import { colophonCopy, copy, writingCopy } from "@/data/meta";
import { posts } from "@/data/writing";

export function Footer() {
  return (
    <footer className="border-t border-line pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-10 font-mono text-xs text-mute md:flex-row md:justify-between md:px-8">
        <p>{copy.footer.copyright}</p>
        <p>
          {copy.footer.built} {copy.footer.honesty}{" "}
          {/* UI-2027 §3.4: what is real, illustrative, simulated and still missing. */}
          <Link href="/colophon" className="inline-flex min-h-6 items-center text-ink underline underline-offset-4 hover:text-accent-text">
            {colophonCopy.footerLink}
          </Link>
          {/* /writing is linked only once a post exists (UI-2027 §8). */}
          {posts.length > 0 && (
            <>
              {" · "}
              <Link href="/writing" className="inline-flex min-h-6 items-center text-ink underline underline-offset-4 hover:text-accent-text">
                {writingCopy.footerLink}
              </Link>
            </>
          )}
        </p>
      </div>
    </footer>
  );
}

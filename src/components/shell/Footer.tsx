import { copy } from "@/data/meta";

export function Footer() {
  return (
    <footer className="border-t border-line pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-10 font-mono text-xs text-mute md:flex-row md:justify-between md:px-8">
        <p>{copy.footer.copyright}</p>
        <p>
          {copy.footer.built} {copy.footer.honesty}
        </p>
      </div>
    </footer>
  );
}

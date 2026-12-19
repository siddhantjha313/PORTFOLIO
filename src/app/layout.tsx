// Fonts (Phase 2), metadata from src/data/meta.ts and JSON-LD Person (Phase 8) are added later.
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

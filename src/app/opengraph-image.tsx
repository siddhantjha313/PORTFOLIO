import { ImageResponse } from "next/og";

// Stub created in Phase 0: a blank 1200x630 card. The themed share image is built in Phase 8.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(<div style={{ display: "flex", width: "100%", height: "100%" }} />, size);
}

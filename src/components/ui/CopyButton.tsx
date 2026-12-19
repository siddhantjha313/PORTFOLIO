"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "./Button";

const noop = () => () => {};

/** Copies text to the clipboard. Renders nothing without JavaScript, where it could not work. */
export function CopyButton({ text, label, copiedLabel, className }: { text: string; label: string; copiedLabel: string; className?: string }) {
  const isClient = useSyncExternalStore(noop, () => true, () => false);
  const [copied, setCopied] = useState(false);
  if (!isClient) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: leave the label unchanged */
    }
  };

  return (
    <Button onClick={copy} className={className}>
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </Button>
  );
}

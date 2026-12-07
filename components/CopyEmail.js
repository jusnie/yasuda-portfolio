"use client";
import { useState } from "react";

const Check = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Embeds (and some browsers) deny clipboard-write through a permissions policy,
// in which case writeText rejects with NotAllowedError. Ask first instead of
// firing a call that can only fail.
const canWriteClipboard = () => {
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) return false;
  try {
    const policy = document.permissionsPolicy ?? document.featurePolicy;
    return !policy?.allowsFeature || policy.allowsFeature("clipboard-write");
  } catch {
    return true;
  }
};

// Last resort: select the address so a keyboard copy works.
const selectAddress = () => {
  const link = document.querySelector('a[href^="mailto:"]');
  const range = document.createRange?.();
  const selection = window.getSelection?.();
  if (!link || !range || !selection) return false;
  range.selectNodeContents(link);
  selection.removeAllRanges();
  selection.addRange(range);
  return true;
};

export default function CopyEmail({ email }) {
  const [status, setStatus] = useState("Copy email");

  const copy = async () => {
    let copied = false;
    if (canWriteClipboard()) {
      try {
        await navigator.clipboard.writeText(email);
        copied = true;
      } catch {
        copied = false;
      }
    }
    if (copied) {
      setStatus("Copied");
    } else {
      setStatus(selectAddress() ? "Selected, press Ctrl+C" : "Select the address above");
    }
    setTimeout(() => setStatus("Copy email"), 2600);
  };

  return (
    <button type="button" className="copy" onClick={copy} aria-live="polite">
      {status === "Copied" && <Check />}
      {status}
    </button>
  );
}

"use client";

import { useState, type FormEvent } from "react";
import type { UiStrings } from "@/lib/ui-strings";

export function ContactForm({ strings }: { strings: UiStrings }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    if (!email) {
      setStatus(strings.contactNeedEmail);
      return;
    }
    if (!message) {
      setStatus(strings.contactNeedMessage);
      return;
    }
    setBusy(true);
    setStatus(strings.contactSending);
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          message,
          name: String(data.get("name") ?? "").trim(),
        }),
      });
      const body = (await response.json().catch(() => ({}))) as { ok?: boolean };
      if (response.ok && body.ok) {
        setStatus(strings.contactStored);
        form.reset();
      } else {
        setStatus(strings.contactFailed);
      }
    } catch {
      setStatus(strings.contactFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="contact-form" data-shipsite-contact onSubmit={onSubmit}>
      <label>
        {strings.contactName}
        <input name="name" type="text" autoComplete="name" />
      </label>
      <label>
        {strings.contactEmail}
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        {strings.contactMessage}
        <textarea name="message" rows={6} required />
      </label>
      <button type="submit" className="send-button" aria-busy={busy || undefined}>
        {busy ? strings.contactSending : strings.contactSend}
      </button>
      <p data-shipsite-status role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}

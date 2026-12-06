"use client";

import { useState } from "react";

export default function ContactForm({ email }: { email: string }) {
  const [status, setStatus] = useState("");

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const subject = `Hello from ${name || "your site"}`;
    const body = `${message}\n\n— ${name || "A visitor"}\n${from}`;
    const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    setStatus("Opening your mail app…");
    window.location.href = href;
    window.setTimeout(() => {
      setStatus(`If nothing opened, write to ${email}.`);
    }, 1400);
  };

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate={false}>
      <label>
        Name
        <input name="name" type="text" autoComplete="name" required placeholder="Your name" />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" />
      </label>
      <label className="full">
        Message
        <textarea
          name="message"
          required
          rows={5}
          placeholder="A question, a book, a photograph of the sky…"
        />
      </label>
      <div className="form-foot">
        <button type="submit" className="button">
          Open in mail app
        </button>
        <span className="form-status" role="status" aria-live="polite">
          {status}
        </span>
      </div>
    </form>
  );
}

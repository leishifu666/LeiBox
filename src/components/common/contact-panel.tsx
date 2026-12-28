"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { CopyButton } from "@/components/docs/copy-button";
import styles from "./contact-panel.module.css";
import { GrowingPanel } from "@/components/common/growing-panel";
import { ClassicSubmitButton, type SubmissionButtonState } from "@/components/common/classic-submit-button";
import { getContactTrigger, setContactOpen, useContactOpen } from "@/components/common/contact-button";
import { useLanguage } from "@/components/common/language-provider";

const RECIPIENT = "leir0491@gmail.com";
type Status = "idle" | "loading" | "success" | "error";
type Delivery = "checking" | "ready" | "unconfigured" | "unavailable";
type Fields = { name: string; email: string; topic: "message" | "submission"; message: string; url: string; website: string };
type FieldErrors = Partial<Record<"message" | "email" | "url", string>>;
type Topic = Fields["topic"];
const EMPTY_DRAFT = { message: "", url: "" };

function errorCopy(status: number, error: unknown) {
  if (status === 503) return "Email is unavailable. Please use email instead.";
  if (status === 429) return "Too many messages. Try again later.";
  if (status === 413) return "Message is too long.";
  if (error === "invalid_email") return "Enter a valid email.";
  if (error === "invalid_url") return "Enter a valid http or https link.";
  if (error === "submission_url_required") return "Add a component link.";
  if (error === "invalid_message") return "Use 10–6,000 characters.";
  if (error === "invalid_name") return "Use a name of 80 characters or fewer.";
  return "Could not send. Please try again.";
}

export function ContactPanel() {
  const { t } = useLanguage();
  const open = useContactOpen();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const urlRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef(() => setContactOpen(false));
  const id = useId();
  const [identity, setIdentity] = useState({ name: "", email: "", website: "" });
  const [topic, setTopic] = useState<Topic>("message");
  const [drafts, setDrafts] = useState({ message: EMPTY_DRAFT, submission: EMPTY_DRAFT });
  const fields: Fields = { ...identity, topic, ...drafts[topic] };
  const [status, setStatus] = useState<Status>("idle");
  const [delivery, setDelivery] = useState<Delivery>("checking");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [validationAttempt, setValidationAttempt] = useState(0);
  const busy = status === "loading";
  const emailOnly = delivery === "unconfigured" || delivery === "unavailable";
  const submission = fields.topic === "submission";
  const submitState: SubmissionButtonState = delivery === "checking" ? "checking" : delivery !== "ready" ? "unavailable"
    : busy ? "loading" : status === "success" ? "success" : Object.keys(fieldErrors).length ? "invalid" : status;
  const submitLabel = submitState === "checking" ? "Checking…" : busy ? "Sending…" : status === "success" ? "Submitted"
    : submitState === "invalid" ? "Check fields" : status === "error" ? "Retry" : "Submit";

  useEffect(() => {
    if (!open || delivery !== "checking") return;
    const controller = new AbortController();
    let disposed = false;
    const timer = window.setTimeout(() => controller.abort(), 5000);
    void (async () => {
      try {
        const response = await fetch("/api/contact", { cache: "no-store", signal: controller.signal });
        const payload: { available?: unknown } = await response.json();
        if (disposed) return;
        setDelivery(response.ok && typeof payload.available === "boolean" ? payload.available ? "ready" : "unconfigured" : "unavailable");
      } catch {
        if (!disposed) setDelivery("unavailable");
      } finally {
        window.clearTimeout(timer);
      }
    })();
    return () => { disposed = true; window.clearTimeout(timer); controller.abort(); };
  }, [open, delivery]);

  function update(key: Exclude<keyof Fields, "topic">, value: string) {
    if (key === "url" || key === "message") {
      setDrafts(current => ({ ...current, [topic]: { ...current[topic], [key]: value } }));
    } else {
      setIdentity(current => ({ ...current, [key]: value }));
    }
    setFieldErrors((current) => {
      const next = { ...current };
      if (key === "message") delete next.message;
      if (key === "email") delete next.email;
      if (key === "url") delete next.url;
      return next;
    });
    if (status === "error" || status === "success") { setStatus("idle"); setError(""); }
  }

  function chooseTopic(next: Topic) {
    setTopic(next);
    setFieldErrors({});
    setStatus("idle");
    setError("");
  }

  // Shared identity, separate drafts. A footer submission must never include a private message.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open && !busy) {
      const next = getContactTrigger()?.dataset.contactTopic === "submission" ? "submission" : "message";
      if (topic !== next) chooseTopic(next);
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || status === "success" || delivery !== "ready") return;
    const next: FieldErrors = {};
    const message = fields.message.trim();
    const email = fields.email.trim();
    const url = fields.url.trim();
    if (message.length < 10 || message.length > 6000) next.message = message ? "Use 10–6,000 characters." : "Write a message.";
    if (fields.topic === "submission" && !url) next.url = "Add a component link.";
    if (url) {
      try {
        const parsed = new URL(url);
        if (!/^https?:\/\//i.test(url) || !["http:", "https:"].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error();
      } catch { next.url = "Enter a valid http or https link."; }
    }
    if (!email || !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email)) next.email = email ? "Enter a valid email." : "Enter your email.";
    setFieldErrors(next);
    if (Object.keys(next).length) {
      setValidationAttempt(current => current + 1);
      if (submission && next.url) urlRef.current?.focus();
      else if (next.message) messageRef.current?.focus();
      else if (next.url) urlRef.current?.focus();
      else if (next.email) emailRef.current?.focus();
      return;
    }
    setStatus("loading");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(fields),
      });
      const payload: { ok?: boolean; error?: unknown } = await response.json().catch(() => ({}));
      if (!response.ok || payload.ok !== true) {
        setError(errorCopy(response.status, payload.error));
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setError("Could not send. Please try again.");
      setStatus("error");
    }
  }

  const subject = submission ? "UI component submission" : "Website message";
  const details = [fields.name && `Name: ${fields.name}`, fields.email && `Reply to: ${fields.email}`, fields.url && `Link: ${fields.url}`].filter(Boolean);
  const mailBody = [...details, "", fields.message].join("\n").trim();
  const mailto = `mailto:${RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`;

  const linkField = (
    <div className={styles.field}>
      <label htmlFor={`${id}-url`}>
        <span>{t(submission ? "Link to the demo or source" : "Reference link")}</span>
        {!submission ? <span className={styles.optional}>{t("Optional")}</span> : null}
      </label>
      <input ref={urlRef} id={`${id}-url`} name="url" type="url" inputMode="url" required={submission} placeholder="https://" maxLength={2048} value={fields.url} disabled={busy} onChange={(event) => update("url", event.target.value)} aria-invalid={fieldErrors.url ? true : undefined} aria-describedby={fieldErrors.url ? `${id}-url-error` : undefined} />
      {fieldErrors.url ? <p id={`${id}-url-error`} role="alert" className="text-xs leading-5 text-destructive">{t(fieldErrors.url)}</p> : null}
    </div>
  );

  return (
    <GrowingPanel
      open={open}
      onOpenChange={setContactOpen}
      trigger={getContactTrigger()}
      triggerSelector='[data-contact-trigger="header"]'
      closeRef={closeRef}
      focusRef={titleRef}
      kind="contact"
      labelledBy={id + "-title"}
    >
      <h2 ref={titleRef} id={id + "-title"} tabIndex={-1} className="sr-only">{t("Contact and submissions")}</h2>
      <form onSubmit={submit} noValidate className={styles.form}>
        <div className={styles.header}>
          <fieldset>
            <legend className="sr-only">{t("Message type")}</legend>
            {([["message", "Message"], ["submission", "Submit a component"]] as const).map(([value, label]) => (
              <label key={value}>
                <input type="radio" name="topic" value={value} checked={topic === value} disabled={busy}
                  onChange={() => chooseTopic(value)} className="sr-only" />
                <span>{t(label)}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" onClick={() => closeRef.current()} aria-label={t("Close contact form")} className="panel-close">
            <X aria-hidden size={18} strokeWidth={1.75} />
          </button>
        </div>
        <div className={`${styles.body} scrollbar-none`}>
          {submission && linkField}
          <div className={styles.field}>
            <label htmlFor={`${id}-message`}>{t(submission ? "Recommendation" : "Your message")}</label>
            <textarea ref={messageRef} id={`${id}-message`} name="message" rows={4}
              placeholder={t(submission ? "What makes this interaction worth trying?" : "What would you like to share?")}
              required minLength={10} maxLength={6000} value={fields.message} disabled={busy} onChange={(event) => update("message", event.target.value)} aria-invalid={fieldErrors.message ? true : undefined} aria-describedby={fieldErrors.message ? `${id}-message-error` : undefined} />
            {fieldErrors.message ? <p id={`${id}-message-error`} role="alert" className="text-xs leading-5 text-destructive">{t(fieldErrors.message)}</p> : null}
          </div>
          {!submission && linkField}
          <div className={styles.details}>
            <div className={styles.field}>
              <label htmlFor={`${id}-email`}>{t("Your email")}</label>
              <input ref={emailRef} id={`${id}-email`} name="email" type="email" inputMode="email" autoComplete="email" required maxLength={254} placeholder="name@example.com" value={fields.email} disabled={busy} onChange={(event) => update("email", event.target.value)} aria-invalid={fieldErrors.email ? true : undefined} aria-describedby={fieldErrors.email ? `${id}-email-error` : undefined} />
              {fieldErrors.email ? <p id={`${id}-email-error`} role="alert" className="text-xs leading-5 text-destructive">{t(fieldErrors.email)}</p> : null}
            </div>
            <div className={styles.field}>
              <label htmlFor={`${id}-name`}><span>{t("Your name")}</span><span className={styles.optional}>{t("Optional")}</span></label>
              <input id={`${id}-name`} name="name" autoComplete="name" placeholder={t("How should I address you?")} maxLength={80} value={fields.name} disabled={busy} onChange={(event) => update("name", event.target.value)} />
            </div>
          </div>

          <div hidden aria-hidden="true">
            <label htmlFor={`${id}-website`}>Website</label>
            <input id={`${id}-website`} name="website" tabIndex={-1} autoComplete="off" value={fields.website} onChange={(event) => update("website", event.target.value)} />
          </div>
          {error ? <p role="alert" className="text-xs leading-5 text-destructive">{t(error)}</p> : null}
        </div>
        <footer className={styles.footer}>
          <span role="status" aria-live="polite" className="sr-only">{busy ? t("Sending…") : status === "success" ? t("Message submitted") : ""}</span>
          {emailOnly ? (
            <>
              <div className={styles.address}>
                <span>{RECIPIENT}</span>
                <CopyButton text={RECIPIENT} className="shrink-0 px-1.5" />
              </div>
              <a className={styles.compose} href={mailto}>{t("Open email")}</a>
            </>
          ) : (
            <>
              <a className={styles.alt} href={mailto}>{t("Use email")}</a>
              <ClassicSubmitButton type="submit" state={submitState} feedbackVersion={validationAttempt} active={open}
                disabled={busy || status === "success" || delivery !== "ready"}>{t(submitLabel)}</ClassicSubmitButton>
            </>
          )}
        </footer>
      </form>
    </GrowingPanel>
  );
}

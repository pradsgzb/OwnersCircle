"use client";
import { House, LoaderCircle, X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { brand } from "@/domain/model";

export async function api<T = Record<string, never>>(body?: object): Promise<T> {
  const response = await fetch("/api/portal", {
    cache: "no-store",
    ...(body
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
      : {}),
  });
  if (!response.headers.get("Content-Type")?.includes("json"))
    throw new Error("Connection failed. Refresh and try again.");
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Unable to complete this request.");
  return data;
}
export function message(e: unknown) {
  return e instanceof Error ? e.message : "Try again in a moment.";
}
export function Logo() {
  return (
    <div className="logo">
      <span>
        <House size={23} strokeWidth={2.3} />
      </span>
      {brand}
    </div>
  );
}
export function Submit({ busy, children }: { busy: boolean; children: ReactNode }) {
  return (
    <button type="submit" className="primary" disabled={busy}>
      {busy ? <LoaderCircle className="animate-spin" /> : children}
    </button>
  );
}
export function Alert({ error }: { error: string }) {
  return error ? (
    <p className="error" role="alert">
      {error}
    </p>
  ) : null;
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const el = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    el.current?.showModal();
  }, []);
  return (
    <dialog ref={el} onCancel={onClose} aria-label={title}>
      <div className="between mb-5">
        <h2>{title}</h2>
        <button className="icon" type="button" onClick={onClose} aria-label="Cancel">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Credentials() {
  return (
    <>
      <label>
        Email address
        <input required name="email" autoComplete="email" type="email" placeholder="you@example.com" />
      </label>
      <label>
        Password
        <input
          required
          name="password"
          minLength={12}
          maxLength={128}
          type="password"
          placeholder="At least 12 characters"
        />
      </label>
    </>
  );
}
export function Entry({ children }: { children: ReactNode }) {
  return (
    <main className="entry">
      <section className="entry-card">
        <Logo />
        {children}
      </section>
    </main>
  );
}

"use client";
import { type FormEvent, useEffect, useState } from "react";
import { Alert, api, Credentials, Entry, message, Submit } from "@/components/shared";

export default function Join() {
  const [info, setInfo] = useState<{ community: string; label: string; token: string }>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const token = window.location.hash.slice(1);
    if (!token) {
      setError("Open the full invitation link from your administrator.");
      return;
    }
    api<{ community: string; label: string }>({ action: "preview", token })
      .then((res) => setInfo({ ...res, token }))
      .catch((e) => setError(message(e)));
  }, []);
  async function claim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api({
        action: "claim",
        token: info?.token,
        ...Object.fromEntries(new FormData(e.currentTarget)),
      });
      window.location.replace("/?view=mine");
    } catch (e) {
      setError(message(e));
      setBusy(false);
    }
  }
  return (
    <Entry>
      {info ? (
        <>
          <p className="eyebrow mt-8">{info.community}</p>
          <h1>Join flat {info.label}</h1>
          <p className="muted">
            Use the invited email. If you already have an account, enter your existing password to link
            this flat.
          </p>
          <form onSubmit={claim}>
            <label>
              Full name
              <input name="name" autoComplete="name" required maxLength={80} />
            </label>
            <Credentials />
            <Submit busy={busy}>Register flat</Submit>
          </form>
        </>
      ) : (
        !error && <p>Checking your invitation…</p>
      )}
      <Alert error={error} />
      <a className="text-link mt-4 inline-block" href="/">
        Return to sign in
      </a>
    </Entry>
  );
}

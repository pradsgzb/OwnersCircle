"use client";
import { ArrowRight, Building2, KeyRound, LoaderCircle } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { Alert, api, Credentials, Entry, message, Submit } from "@/components/shared";
import { Workspace } from "@/components/workspace";
import type { Dashboard } from "@/domain/model";

type State = { demo: boolean; data: Dashboard | null };
export default function Home() {
  const [state, setState] = useState<State>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setState(await api<State>());
  }, []);
  useEffect(() => {
    load().catch((e) => setError(message(e)));
  }, [load]);
  async function login(fields: object) {
    setError("");
    setBusy(true);
    try {
      await api({ action: "login", ...fields });
      await load();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    login(Object.fromEntries(new FormData(e.currentTarget)));
  }
  if (!state)
    return (
      <Entry>
        {error ? (
          <>
            <Alert error={error} />
            <button className="primary" type="button" onClick={() => location.reload()}>
              Retry
            </button>
          </>
        ) : (
          <div className="flex gap-2 items-center mt-8">
            <LoaderCircle className="animate-spin" />
            Opening your community…
          </div>
        )}
      </Entry>
    );
  if (state.data) return <Workspace data={state.data} reload={load} demo={state.demo} />;
  return (
    <Entry>
      <h1 className="mt-8">Welcome back</h1>
      <p className="muted">Sign in to your private rental community.</p>
      <form onSubmit={submit}>
        <Credentials />
        <Submit busy={busy}>
          Sign in <ArrowRight />
        </Submit>
      </form>
      <Alert error={error} />
      <p className="muted text-sm mt-5">New owner? Use the invitation link for your flat.</p>
      {state.demo && (
        <div className="demo">
          <p className="eyebrow">Explore the local demo</p>
          <div className="flex gap-3 mt-3">
            {["Owner", "Admin"].map((role, i) => (
              <button
                key={role}
                disabled={busy}
                className="secondary flex-1"
                type="button"
                onClick={() =>
                  login({ email: `${role.toLowerCase()}@demo.invalid`, password: "Local-demo-2026" })
                }
              >
                {i ? <KeyRound /> : <Building2 />}
                {role}
              </button>
            ))}
          </div>
        </div>
      )}
    </Entry>
  );
}

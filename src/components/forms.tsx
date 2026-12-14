"use client";
import { Check, Copy } from "lucide-react";
import { type FormEvent, useState } from "react";
import { type Dashboard, type Flat, furnishings, layouts, statuses } from "@/domain/model";
import { Alert, api, Modal, message, Submit } from "./shared";
export type Editor =
  | { action: "update"; flat: Flat }
  | { action: "invite" }
  | { action: "lead"; target?: string }
  | { action: "close" | "revoke"; id: string };
const titles = {
  update: "Edit flat",
  invite: "Invite an owner",
  lead: "Share a rental lead",
  close: "Close this lead?",
  revoke: "Revoke invitation?",
};
function Choices({ items }: { items: readonly string[] }) {
  return items.map((item) => <option key={item}>{item}</option>);
}
function EditFlat({ flat }: { flat: Flat }) {
  const [status, select] = useState<string>(flat.status);
  return (
    <>
      <input type="hidden" name="id" value={flat.id} />
      <label>
        Rental status
        <select name="status" value={status} onChange={(e) => select(e.target.value)}>
          {Object.entries(statuses).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      {(status === "future" || status === "notice") && (
        <label>
          Expected availability
          <input name="available_on" type="date" defaultValue={flat.available_on || ""} required />
        </label>
      )}
      <div className="pair">
        <label>
          Layout
          <select name="layout" defaultValue={flat.layout}>
            <Choices items={layouts} />
          </select>
        </label>
        <label>
          Furnishing
          <select name="furnishing" defaultValue={flat.furnishing}>
            <Choices items={furnishings} />
          </select>
        </label>
      </div>
      <label>
        Monthly asking rent (₹)
        <input
          name="rent_inr"
          type="number"
          min="1"
          max="100000000"
          defaultValue={flat.rent_inr ?? ""}
        />
      </label>
      <label className="check">
        <input type="checkbox" name="share_rent" defaultChecked={!!flat.share_rent} />
        Show asking rent to the community
      </label>
      <label>
        Private inventory
        <textarea
          name="inventory"
          rows={3}
          maxLength={1500}
          defaultValue={flat.inventory || ""}
          placeholder="e.g. 2 beds, 3 fans, 1 refrigerator"
        />
      </label>
    </>
  );
}
export function EditorModal({
  editor,
  data,
  cancel,
  done,
  reload,
}: {
  editor: Editor;
  data: Dashboard;
  cancel: () => void;
  done: () => void;
  reload: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    const payload: Record<string, unknown> = { action: editor.action, ...fields };
    if (editor.action === "update")
      Object.assign(payload, {
        available_on: fields.available_on || null,
        rent_inr: fields.rent_inr ? Number(fields.rent_inr) : null,
        share_rent: !!fields.share_rent,
      });
    if (editor.action === "lead")
      Object.assign(payload, { budget_inr: Number(fields.budget_inr), flat_id: fields.flat_id || null });
    if (editor.action === "close" || editor.action === "revoke") payload.id = editor.id;
    try {
      const res = await api<{ token?: string }>(payload);
      if (res.token) setUrl(`${window.location.origin}/join#${res.token}`);
      await reload();
      if (!res.token) done();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setError("Select the link and copy it manually.");
    }
  }
  return (
    <Modal
      title={
        url
          ? "Invitation ready"
          : editor.action === "update"
            ? `Edit ${editor.flat.label}`
            : titles[editor.action]
      }
      onClose={() => {
        if (!busy) cancel();
      }}
    >
      {url ? (
        <div className="grid gap-4">
          <p>
            Copy this one-use link now. Send it privately to the verified owner. The link expires in
            seven days.
          </p>
          <label>
            Invitation link
            <input readOnly value={url} onFocus={(e) => e.target.select()} />
          </label>
          <button className="primary" type="button" onClick={copy}>
            {copied ? (
              <>
                <Check />
                Copied
              </>
            ) : (
              <>
                <Copy />
                Copy link
              </>
            )}
          </button>
          <button type="button" className="secondary" onClick={done}>
            Done
          </button>
          <Alert error={error} />
        </div>
      ) : (
        <form onSubmit={save}>
          {editor.action === "update" && <EditFlat flat={editor.flat} />}
          {editor.action === "lead" && (
            <>
              <label>
                Share with
                <select name="flat_id" defaultValue={editor.target || ""}>
                  <option value="">All community members</option>
                  {data.flats
                    .filter((f) => !f.mine)
                    .map((f) => (
                      <option key={f.id} value={f.id}>
                        Owner of {f.label}
                      </option>
                    ))}
                </select>
              </label>
              <div className="pair">
                <label>
                  Layout needed
                  <select name="layout" defaultValue="2 BHK">
                    <Choices items={layouts.slice(1)} />
                  </select>
                </label>
                <label>
                  Max rent (₹/month)
                  <input type="number" min={1} max={100000000} name="budget_inr" required />
                </label>
              </div>
              <label>
                Move-in date
                <input type="date" name="move_on" min={data.today} required />
              </label>
              <p className="muted text-sm">
                Shared leads show your name and the requirements. Keep prospective tenant contact details
                private.
              </p>
            </>
          )}
          {editor.action === "invite" && (
            <>
              <label>
                Flat number
                <input name="label" placeholder="e.g. B-2102" maxLength={48} required />
              </label>
              <label>
                Owner email
                <input name="email" type="email" required />
              </label>
              <p className="muted text-sm">
                Verify ownership before sharing. Creating a new link replaces any unused link for the
                same flat.
              </p>
            </>
          )}
          {editor.action === "close" && (
            <p>The lead will leave the active board for everyone who can see it.</p>
          )}
          {editor.action === "revoke" && (
            <p>This link will stop working immediately. You can generate another one later.</p>
          )}
          <Alert error={error} />
          <Submit busy={busy}>
            {
              {
                invite: "Generate link",
                update: "Save changes",
                lead: "Share lead",
                close: "Close lead",
                revoke: "Revoke link",
              }[editor.action]
            }
          </Submit>
        </form>
      )}
    </Modal>
  );
}

"use client";
import {
  Building2,
  CalendarDays,
  ChevronRight,
  CircleCheck,
  Clock3,
  DoorOpen,
  House,
  KeyRound,
  List,
  LogOut,
  MapPin,
  MessagesSquare,
  Pencil,
  Plus,
  Search,
  Send,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import {
  type Dashboard,
  dateLabel,
  type Flat,
  flatKey,
  layouts,
  matches,
  money,
  statuses,
  statusText,
} from "@/domain/model";
import { type Editor, EditorModal } from "./forms";
import { Alert, api, Logo, message } from "./shared";

type View = "all" | "mine" | "leads" | "invites";
const nav = [
  ["all", "Community", Building2],
  ["mine", "My flats", House],
  ["leads", "Rental leads", MessagesSquare],
  ["invites", "Invitations", KeyRound],
] as const;
function firstView(admin: boolean): View {
  const v = new URLSearchParams(window.location.search).get("view");
  return v === "mine" || v === "leads" || (v === "invites" && admin) ? v : "all";
}
function StatLine({ flat, today }: { flat: Flat; today: string }) {
  return <span className={`badge ${flat.status}`}>{statusText(flat, today)}</span>;
}
function Empty({ children }: { children: React.ReactNode }) {
  return <div className="empty">{children}</div>;
}
function FlatRow({ flat, today, open }: { flat: Flat; today: string; open: (e: Editor) => void }) {
  return (
    <div className="flat-row">
      <div className="unit">
        <span className="building">
          <Building2 />
        </span>
        <div>
          <strong>{flat.label}</strong>
          {flat.mine && <small>Your flat</small>}
        </div>
      </div>
      <div className="spec">
        {flat.layout}
        <small>{flat.furnishing}</small>
      </div>
      <div className="price">
        {money(flat.rent_inr)}
        {flat.rent_inr && <small>per month</small>}
      </div>
      <div className="status">
        <StatLine flat={flat} today={today} />
        {flat.available_on && <small>{dateLabel(flat.available_on)}</small>}
      </div>
      {flat.mine ? (
        <button
          type="button"
          className="row-action"
          aria-label={`Edit ${flat.label}`}
          onClick={() => open({ action: "update", flat })}
        >
          <Pencil />
          Edit
        </button>
      ) : (
        <button
          type="button"
          className="row-action"
          aria-label={`Refer to ${flat.label}`}
          onClick={() => open({ action: "lead", target: flat.id })}
        >
          <Send />
          Refer
        </button>
      )}
    </div>
  );
}
export function Workspace({
  data,
  reload,
  demo,
}: {
  data: Dashboard;
  reload: () => Promise<void>;
  demo: boolean;
}) {
  const { me, flats, leads, invitations, today } = data;
  const admin = me.role === "admin";
  const [view, setView] = useState<View>(() => firstView(admin));
  const [query, search] = useState("");
  const [status, filter] = useState("");
  const [layout, pick] = useState("");
  const [agenda, setAgenda] = useState(false);
  const [editor, open] = useState<Editor>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const mine = flats.filter((f) => f.mine);
  const soon = (f: Flat) => f.available_on !== null && f.available_on > today;
  const base = view === "mine" ? mine : flats;
  const filtered = base.filter(
    (f) =>
      (!status || (status === "soon" ? soon(f) : status === f.status)) &&
      (!layout || f.layout === layout) &&
      flatKey(f.label).includes(flatKey(query)),
  );
  const visible = agenda
    ? filtered
        .filter((f) => f.available_on)
        .sort((a, b) => String(a.available_on).localeCompare(String(b.available_on)))
    : filtered;
  const stats = [
    { label: "Registered flats", n: flats.length, icon: Building2, style: "navy", target: "" },
    {
      label: "Available now",
      n: flats.filter((f) => f.status === "ready").length,
      icon: DoorOpen,
      style: "mint",
      target: "ready",
    },
    { label: "Upcoming", n: flats.filter(soon).length, icon: Clock3, style: "blue", target: "soon" },
    { label: "Active leads", n: leads.length, icon: MessagesSquare, style: "amber", target: "leads" },
  ];
  function change(next: View, key = "") {
    setView(next);
    search("");
    filter(key);
    pick("");
    setAgenda(false);
    setNotice("");
    setError("");
    window.history.replaceState(null, "", next === "all" ? "/" : `/?view=${next}`);
  }
  async function signOut() {
    try {
      await api({ action: "logout" });
      location.replace("/");
    } catch (e) {
      setError(message(e));
    }
  }
  function done() {
    const action = editor?.action;
    open(undefined);
    if (action === "lead") change("leads");
    if (action === "invite") change("invites");
    setNotice(
      action === "lead"
        ? "Lead shared."
        : action === "close"
          ? "Lead closed."
          : action === "update"
            ? "Flat updated."
            : action === "revoke"
              ? "Invitation revoked."
              : "Invitation created.",
    );
  }
  return (
    <>
      <header>
        <div className="shell top">
          <Logo />
          <nav>
            {nav.map(([key, label, Icon]) =>
              key === "invites" && !admin ? null : (
                <button
                  key={key}
                  type="button"
                  className={view === key ? "active" : ""}
                  onClick={() => change(key)}
                >
                  <Icon />
                  {label}
                </button>
              ),
            )}
          </nav>
          <div className="person">
            <span className="avatar">
              {me.name
                .split(" ")
                .slice(0, 2)
                .map((s) => s[0])
                .join("")}
            </span>
            <span>
              {me.name}
              <small>
                {admin ? "Administrator" : "Owner"}
                {demo ? " · Demo" : ""}
              </small>
            </span>
            <button
              type="button"
              className="icon"
              aria-label="Sign out"
              title="Sign out"
              onClick={signOut}
            >
              <LogOut />
            </button>
          </div>
        </div>
      </header>
      <main className="shell body">
        <div className="between title">
          <div>
            <p className="eyebrow flex items-center gap-1.5">
              <MapPin />
              {me.community}
            </p>
            <h1>
              {
                {
                  all: "Community overview",
                  mine: "My flats",
                  leads: "Rental leads",
                  invites: "Owner invitations",
                }[view]
              }
            </h1>
          </div>
          <div className="actions">
            {admin && view === "all" && (
              <button type="button" className="secondary" onClick={() => open({ action: "invite" })}>
                <UserPlus />
                Invite owner
              </button>
            )}
            {view === "invites" ? (
              <button className="primary" type="button" onClick={() => open({ action: "invite" })}>
                <UserPlus />
                Invite owner
              </button>
            ) : (
              <button type="button" className="primary" onClick={() => open({ action: "lead" })}>
                <Plus />
                Share lead
              </button>
            )}
          </div>
        </div>
        <Alert error={error} />
        {notice && (
          <div className="notice" role="status">
            <CircleCheck />
            {notice}
            <button type="button" onClick={() => setNotice("")}>
              Dismiss
            </button>
          </div>
        )}
        {view === "all" && (
          <div className="stats">
            {stats.map((s) => (
              <button
                type="button"
                key={s.label}
                onClick={() => (s.target === "leads" ? change("leads") : change("all", s.target))}
              >
                <span className={`stat-icon ${s.style}`}>
                  <s.icon />
                </span>
                <div>
                  <small>{s.label}</small>
                  <strong>{s.n}</strong>
                </div>
                <ChevronRight className="chev" />
              </button>
            ))}
          </div>
        )}
        {(view === "mine" || view === "all") && (
          <section className="panel">
            <div className="between panel-head">
              <h2>
                {agenda ? "Availability agenda" : view === "mine" ? "My properties" : "Flat directory"}{" "}
                <span className="count">{visible.length}</span>
              </h2>
              <div className="segment">
                <button type="button" aria-pressed={!agenda} onClick={() => setAgenda(false)}>
                  <List />
                  List
                </button>
                <button
                  type="button"
                  aria-pressed={agenda}
                  onClick={() => {
                    filter("");
                    setAgenda(true);
                  }}
                >
                  <CalendarDays />
                  Agenda
                </button>
              </div>
            </div>
            <div className="filters">
              <label className="search">
                <Search />
                <input
                  aria-label="Search by flat number"
                  placeholder="Search flat number"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              </label>
              <select
                aria-label="Filter by layout"
                value={layout}
                onChange={(e) => pick(e.target.value)}
              >
                <option value="">All layouts</option>
                {layouts.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
              <select
                aria-label="Filter by status"
                value={status}
                onChange={(e) => filter(e.target.value)}
              >
                <option value="">All statuses</option>
                <option value="soon">Upcoming</option>
                {Object.entries(statuses)
                  .filter(([key]) => !agenda || key === "future" || key === "notice")
                  .map(([key, title]) => (
                    <option key={key} value={key}>
                      {title}
                    </option>
                  ))}
              </select>
            </div>
            {agenda && (
              <p className="hint">
                Expected availability by date. Owners must confirm when their flat is ready.
              </p>
            )}
            <div className="flat-row headings">
              <span>Flat</span>
              <span>Configuration</span>
              <span>Asking rent</span>
              <span>Availability</span>
              <span>Action</span>
            </div>
            {visible.map((f) => (
              <FlatRow key={f.id} flat={f} today={today} open={open} />
            ))}
            {!visible.length && (
              <Empty>
                {view === "mine" && !mine.length
                  ? "No flats linked to your account. Open an invitation to add one."
                  : agenda
                    ? "No dated availability matches these filters."
                    : "No flats match these filters."}
              </Empty>
            )}
          </section>
        )}
        {view === "leads" && (
          <div className="leads">
            {leads.map((l) => {
              const fit = flats.filter((f) => matches(f, l, today));
              return (
                <section className="panel lead" key={l.id}>
                  <div className="between">
                    <span className="badge ready">{l.recipient ? "Direct" : "Community"}</span>
                    <span className="muted text-sm">
                      {l.mine ? "Shared by you" : `From ${l.author}`}
                    </span>
                  </div>
                  <h2>
                    {l.layout} · up to {money(l.budget_inr)}
                  </h2>
                  <p className="muted">Move in by {dateLabel(l.move_on)}</p>
                  {l.recipient && <p className="muted">To {l.recipient}</p>}
                  <div className="match">
                    <strong>
                      {fit.length} matching {fit.length === 1 ? "flat" : "flats"}
                    </strong>
                    <p>
                      {fit.length
                        ? fit.map((f) => f.label).join(", ")
                        : "No match with a visible rent and suitable date."}
                    </p>
                  </div>
                  {l.mine && (
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => open({ action: "close", id: l.id })}
                    >
                      Close lead
                    </button>
                  )}
                </section>
              );
            })}
            {!leads.length && <Empty>There are no active leads.</Empty>}
          </div>
        )}
        {view === "invites" && admin && (
          <section className="panel">
            <div className="panel-head">
              <h2>Registration links</h2>
            </div>
            {invitations.map((v) => (
              <div className="invite-row" key={v.id}>
                <strong>{v.label}</strong>
                <span className="muted">Expiry · {dateLabel(v.expiry)}</span>
                <span
                  className={`badge ${v.state === "Pending" ? "notice" : v.state === "Claimed" ? "ready" : ""}`}
                >
                  {v.state}
                </span>
                {v.state === "Pending" && (
                  <button
                    className="text-link"
                    type="button"
                    onClick={() => open({ action: "revoke", id: v.id })}
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
            {!invitations.length && <Empty>Invite a verified owner to register their flat.</Empty>}
          </section>
        )}
        <footer>Private owner community · {dateLabel(today)} · IST</footer>
      </main>
      {editor && (
        <EditorModal
          editor={editor}
          data={data}
          cancel={() => open(undefined)}
          done={done}
          reload={reload}
        />
      )}
    </>
  );
}

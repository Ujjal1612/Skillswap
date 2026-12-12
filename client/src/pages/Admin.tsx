import { ArrowLeft, Check, CircleAlert, ShieldCheck, Sparkles, Users, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

export default function Admin() {
  const auth = useAuth();
  const isAdmin = auth.user?.role === "admin";
  const overview = trpc.admin.overview.useQuery(undefined, { enabled: isAdmin });
  const updateUserRole = trpc.admin.setUserRole.useMutation({ onSuccess: () => overview.refetch() });
  const updateOfferStatus = trpc.admin.setOfferStatus.useMutation({ onSuccess: () => overview.refetch() });
  const updateSessionStatus = trpc.admin.setSessionStatus.useMutation({ onSuccess: () => overview.refetch() });

  if (auth.loading) {
    return <div className="admin-state"><Sparkles size={22} /><p>Loading owner workspace…</p></div>;
  }

  if (!auth.user) {
    return <div className="admin-state"><CircleAlert size={26} /><h1>Owner access required</h1><p>Sign in with the project owner account to manage SkillSwap.</p><button className="primary-button" onClick={() => { window.location.href = "/"; }}>Back to SkillSwap</button></div>;
  }

  if (!isAdmin) {
    return <div className="admin-state"><ShieldCheck size={26} /><h1>This space is private.</h1><p>Your account is a learner account. Ask the project owner to grant admin access if you need to manage the campus.</p><button className="secondary-button" onClick={() => { window.location.href = "/"; }}>Back to SkillSwap</button></div>;
  }

  const users = overview.data?.users ?? [];
  const offers = overview.data?.offers ?? [];
  const sessions = overview.data?.sessions ?? [];
  const activeOffers = offers.filter((offer) => offer.status === "active").length;
  const openSessions = sessions.filter((session) => ["proposed", "confirmed"].includes(session.status)).length;

  return (
    <div className="admin-shell">
      <header className="admin-topbar"><button className="admin-back" onClick={() => { window.location.href = "/"; }}><ArrowLeft size={16} />SkillSwap workspace</button><div className="admin-owner"><span className="admin-dot" /><span>Owner console</span><strong>{auth.user.name || "Admin"}</strong></div></header>
      <main className="admin-page">
        <section className="admin-hero"><div><span className="eyebrow">Governance, without the noise</span><h1>Keep the campus<br /><em>healthy.</em></h1><p>Manage the people, offers, and exchanges that keep SkillSwap useful.</p></div><div className="owner-badge"><ShieldCheck size={18} /><div><strong>Admin protected</strong><span>Role checks run on the server</span></div></div></section>
        <section className="admin-metrics"><div><strong>{users.length}</strong><span>members</span></div><div><strong>{activeOffers}</strong><span>active offers</span></div><div><strong>{openSessions}</strong><span>open exchanges</span></div><div><strong>{overview.data?.credits.length ?? 0}</strong><span>credit events</span></div></section>

        <section className="admin-section"><div className="admin-section-heading"><div><span className="eyebrow">People</span><h2>Members & roles</h2></div><span className="admin-count">{users.length} records</span></div><div className="admin-table">{users.length === 0 && <div className="admin-empty">No signed-in members yet. Owner access will appear here after the first OAuth login.</div>}{users.map((user) => <div className="admin-row" key={user.id}><div className="admin-user-avatar">{(user.name || "U").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div><div className="admin-row-main"><strong>{user.name || "Unnamed student"}</strong><span>{user.email || user.openId}</span></div><span className={`role-chip ${user.role}`}>{user.role}</span><button className="admin-action" onClick={() => updateUserRole.mutate({ userId: user.id, role: user.role === "admin" ? "user" : "admin" })}>{user.role === "admin" ? "Remove admin" : "Make admin"}</button></div>)}</div></section>

        <section className="admin-section"><div className="admin-section-heading"><div><span className="eyebrow">Moderation</span><h2>Skill offers</h2></div><span className="admin-count">{offers.length} records</span></div><div className="admin-table">{offers.length === 0 && <div className="admin-empty">No persisted offers yet. New offers created by signed-in students will appear here.</div>}{offers.map((offer) => <div className="admin-row" key={offer.id}><div className="admin-offer-icon"><Sparkles size={15} /></div><div className="admin-row-main"><strong>{offer.title}</strong><span>{offer.ownerName} · {offer.category}</span></div><span className={`role-chip ${offer.status}`}>{offer.status}</span><button className="admin-action" onClick={() => updateOfferStatus.mutate({ offerId: offer.id, status: offer.status === "active" ? "paused" : "active" })}>{offer.status === "active" ? "Pause" : "Restore"}</button></div>)}</div></section>

        <section className="admin-section"><div className="admin-section-heading"><div><span className="eyebrow">Exchange health</span><h2>Session requests</h2></div><span className="admin-count">{sessions.length} records</span></div><div className="admin-table">{sessions.length === 0 && <div className="admin-empty">No exchange requests yet. The first proposed exchange will appear here.</div>}{sessions.map((session) => <div className="admin-row" key={session.id}><div className="admin-offer-icon"><Users size={15} /></div><div className="admin-row-main"><strong>Exchange #{session.id}</strong><span>Offer #{session.offerId} · {session.mode}</span></div><span className={`role-chip ${session.status}`}>{session.status}</span><div className="admin-inline-actions"><button className="admin-icon-action" aria-label="Confirm session" onClick={() => updateSessionStatus.mutate({ sessionId: session.id, status: "confirmed" })}><Check size={15} /></button><button className="admin-icon-action danger" aria-label="Cancel session" onClick={() => updateSessionStatus.mutate({ sessionId: session.id, status: "cancelled" })}><X size={15} /></button></div></div>)}</div></section>
        <p className="admin-footnote"><ShieldCheck size={14} /> The server enforces admin permissions. The UI is only a convenience layer, so direct API calls cannot bypass owner checks.</p>
      </main>
    </div>
  );
}

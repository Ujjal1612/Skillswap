import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Compass,
  Gem,
  Heart,
  LogIn,
  LogOut,
  LayoutGrid,
  Menu,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Star,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

type View = "home" | "discover" | "skills" | "sessions";
type Peer = {
  id: number;
  name: string;
  initials: string;
  accent: string;
  role: string;
  campus: string;
  teaches: string[];
  wants: string[];
  rating: number;
  sessions: number;
  availability: string;
  match: number;
  online?: boolean;
};

type Session = {
  id: number;
  title: string;
  partner: string;
  initials: string;
  accent: string;
  date: string;
  time: string;
  mode: string;
  status: "upcoming" | "pending" | "completed";
  kind: "learn" | "teach";
};

type SkillOffer = {
  id: number;
  title: string;
  description: string;
  learners: number;
  featured?: boolean;
};

const peers: Peer[] = [
  {
    id: 1,
    name: "Aminul Barbuiya",
    initials: "AM",
    accent: "violet",
    role: "Computer Science · 3rd year",
    campus: "Northbridge University",
    teaches: ["React", "JavaScript", "Web design"],
    wants: ["Product strategy", "Public speaking"],
    rating: 4.9,
    sessions: 18,
    availability: "Tue, Thu evenings",
    match: 96,
    online: true,
  },
  {
    id: 2,
    name: "Shreya Singha",
    initials: "MC",
    accent: "peach",
    role: "Visual Communication · 2nd year",
    campus: "Northbridge University",
    teaches: ["Figma", "Brand identity", "Illustration"],
    wants: ["Python basics", "Motion design"],
    rating: 4.8,
    sessions: 26,
    availability: "Mon, Wed afternoons",
    match: 91,
    online: true,
  },
  {
    id: 3,
    name: "Ankit Singha",
    initials: "NW",
    accent: "blue",
    role: "Business Analytics · 4th year",
    campus: "Northbridge University",
    teaches: ["Excel", "Data storytelling", "SQL"],
    wants: ["Photography", "UX research"],
    rating: 5.0,
    sessions: 11,
    availability: "Weekends",
    match: 87,
  },
  {
    id: 4,
    name: "Sana Iyer",
    initials: "SI",
    accent: "lime",
    role: "Media Studies · 1st year",
    campus: "Northbridge University",
    teaches: ["Video editing", "Copywriting", "Podcasting"],
    wants: ["Illustration", "Social media"],
    rating: 4.7,
    sessions: 9,
    availability: "Flexible",
    match: 83,
  },
];

const sessions: Session[] = [
  {
    id: 1,
    title: "Figma foundations",
    partner: "Shreya Singha",
    initials: "MC",
    accent: "peach",
    date: "Today",
    time: "6:30 PM – 7:30 PM",
    mode: "Library, floor 2",
    status: "upcoming",
    kind: "learn",
  },
  {
    id: 2,
    title: "React component patterns",
    partner: "Aminul Barbuiya",
    initials: "AM",
    accent: "violet",
    date: "Thu, Oct 24",
    time: "5:00 PM – 6:00 PM",
    mode: "Video call",
    status: "pending",
    kind: "learn",
  },
  {
    id: 3,
    title: "Pitch deck feedback",
    partner: "Leo Park",
    initials: "LP",
    accent: "orange",
    date: "Mon, Oct 14",
    time: "4:00 PM – 5:00 PM",
    mode: "Student union",
    status: "completed",
    kind: "teach",
  },
];

const categories = ["All skills", "Design", "Tech", "Business", "Creative"];

function Avatar({ initials, accent, size = "md" }: { initials: string; accent: string; size?: "sm" | "md" | "lg" }) {
  return <div className={`avatar avatar-${accent} avatar-${size}`}>{initials}</div>;
}

function SkillPill({ children, tone = "purple" }: { children: React.ReactNode; tone?: "purple" | "lime" | "muted" }) {
  return <span className={`skill-pill skill-pill-${tone}`}>{children}</span>;
}

function Metric({ icon: Icon, value, label, tone }: { icon: typeof Gem; value: string; label: string; tone: string }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={17} strokeWidth={2.2} /></div>
      <div><strong>{value}</strong><span>{label}</span></div>
    </div>
  );
}

function PeerCard({ peer, onOpen, isFavorite, onFavorite }: { peer: Peer; onOpen: () => void; isFavorite: boolean; onFavorite: () => void }) {
  return (
    <article className="peer-card">
      <div className="peer-card-top">
        <div className="peer-profile" onClick={onOpen} role="button" tabIndex={0} onKeyDown={(event) => event.key === "Enter" && onOpen()}>
          <div className="avatar-wrap"><Avatar initials={peer.initials} accent={peer.accent} /><span className={`presence-dot ${peer.online ? "is-online" : ""}`} /></div>
          <div>
            <h3>{peer.name}</h3>
            <p>{peer.role} · {peer.campus}</p>
          </div>
        </div>
        <button className={`icon-button ${isFavorite ? "is-favorite" : ""}`} onClick={onFavorite} aria-label={isFavorite ? "Remove from saved" : "Save profile"}>
          <Heart size={17} fill={isFavorite ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="match-line"><span><Sparkles size={13} /> {peer.match}% match</span><span>{peer.rating} <Star size={12} fill="currentColor" /></span></div>
      <div className="peer-skill-block"><span className="label">Can teach</span><div className="pill-row">{peer.teaches.map((skill) => <SkillPill key={skill}>{skill}</SkillPill>)}</div></div>
      <div className="peer-skill-block"><span className="label">Wants to learn</span><div className="pill-row">{peer.wants.map((skill) => <SkillPill key={skill} tone="lime">{skill}</SkillPill>)}</div></div>
      <div className="peer-card-footer"><span><Clock3 size={13} /> {peer.availability}</span><button onClick={onOpen}>View exchange <ArrowRight size={14} /></button></div>
    </article>
  );
}

function Modal({ peer, onClose, onBook }: { peer: Peer | null; onClose: () => void; onBook: () => void }) {
  if (!peer) return null;
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="exchange-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        <div className="modal-heading"><Avatar initials={peer.initials} accent={peer.accent} size="lg" /><div><span className="eyebrow">{peer.match}% skill match</span><h2>{peer.name}</h2><p>{peer.role} · {peer.campus}</p></div></div>
        <div className="modal-grid"><div><span className="label">I can learn</span><div className="modal-skill-list">{peer.teaches.map((skill) => <div className="modal-skill" key={skill}><BookOpen size={15} />{skill}<Check size={15} /></div>)}</div></div><div><span className="label">I can offer</span><div className="modal-skill-list">{peer.wants.map((skill) => <div className="modal-skill offer" key={skill}><Zap size={15} />{skill}<Plus size={15} /></div>)}</div></div></div>
        <div className="modal-note"><MessageCircle size={17} /><span>“I learn best by building together. Happy to keep it practical and beginner-friendly.”</span></div>
        <div className="modal-footer"><div><strong>1 credit</strong><span>per 60 min session</span></div><button className="primary-button" onClick={onBook}>Propose an exchange <ArrowRight size={16} /></button></div>
      </div>
    </div>
  );
}

function AddSkillModal({ onClose, onSave }: { onClose: () => void; onSave: (skill: string, description: string) => void }) {
  const [skill, setSkill] = useState("");
  const [description, setDescription] = useState("");
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="exchange-modal small-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>
        <span className="eyebrow">Share what you know</span><h2>Add a skill offer</h2><p className="modal-copy">List something you can teach and help someone on campus make progress.</p>
        <label className="form-label">Skill or topic<input value={skill} onChange={(event) => setSkill(event.target.value)} placeholder="e.g. Notion, calculus, guitar" autoFocus /></label>
        <label className="form-label">Short description<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What will a student learn in one session?" rows={3} /></label>
        <div className="modal-footer"><span className="credit-note"><Gem size={16} /> Earn 1 credit per session</span><button className="primary-button" onClick={() => onSave(skill.trim(), description.trim())} disabled={!skill.trim()}>Publish offer <ArrowRight size={16} /></button></div>
      </div>
    </div>
  );
}

export default function Home() {
  const auth = useAuth();
  const catalogQuery = trpc.catalog.list.useQuery();
  const myOffersQuery = trpc.offers.mine.useQuery(undefined, { enabled: Boolean(auth.user) });
  const createOfferMutation = trpc.offers.create.useMutation({
    onSuccess: () => { catalogQuery.refetch(); myOffersQuery.refetch(); },
  });
  const proposeExchangeMutation = trpc.exchanges.propose.useMutation();
  const [activeView, setActiveView] = useState<View>("home");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All skills");
  const [favorites, setFavorites] = useState<number[]>([2]);
  const [selectedPeer, setSelectedPeer] = useState<Peer | null>(null);
  const [addSkillOpen, setAddSkillOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [sortMode, setSortMode] = useState<"match" | "activity">("match");
  const [sessionFilter, setSessionFilter] = useState<"upcoming" | "completed" | "requests">("upcoming");
  const [sessionList, setSessionList] = useState<Session[]>(sessions);
  const [skillOffers, setSkillOffers] = useState<SkillOffer[]>([
    { id: 1, title: "React & frontend foundations", description: "Make your first component, understand state, and ship a tiny project.", learners: 12, featured: true },
    { id: 2, title: "Design systems in Figma", description: "Build a tidy, reusable component library that makes your team faster.", learners: 8 },
  ]);
  const displayPeers: Peer[] = catalogQuery.data?.offers?.length ? catalogQuery.data.offers : peers;
  const visibleSkillOffers: SkillOffer[] = auth.user ? (myOffersQuery.data ?? []).map((offer, index) => ({ id: offer.id, title: offer.title, description: offer.description, learners: offer.sessionCount, featured: index === 0 })) : skillOffers;

  const filteredPeers = useMemo(() => {
    const query = search.toLowerCase().trim();
    const results = displayPeers.filter((peer) => {
      const searchable = [peer.name, peer.role, ...peer.teaches, ...peer.wants].join(" ").toLowerCase();
      const categoryMatch = category === "All skills" || (category === "Design" && peer.teaches.some((skill) => ["Figma", "Brand identity", "Illustration", "UX research"].includes(skill))) || (category === "Tech" && peer.teaches.some((skill) => ["React", "JavaScript", "Web design", "SQL", "Excel"].includes(skill))) || (category === "Business" && peer.teaches.some((skill) => ["Data storytelling", "Copywriting"].includes(skill))) || (category === "Creative" && peer.teaches.some((skill) => ["Video editing", "Podcasting", "Illustration"].includes(skill)));
      return categoryMatch && (!query || searchable.includes(query));
    });
    return [...results].sort((a, b) => sortMode === "match" ? b.match - a.match : b.sessions - a.sessions);
  }, [category, displayPeers, search, sortMode]);

  const toggleFavorite = (id: number) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const navigate = (view: View) => { setActiveView(view); setMobileNav(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const bookExchange = () => {
    if (!selectedPeer) return;
    const partner = selectedPeer;
    setSessionList((current) => [{ id: Date.now(), title: `${partner.teaches[0]} exchange`, partner: partner.name, initials: partner.initials, accent: partner.accent, date: "Proposed", time: "Choose a time", mode: "Waiting for reply", status: "pending", kind: "learn" }, ...current]);
    setSelectedPeer(null);
    toast.success("Exchange request sent", { description: "We’ll let them know and keep your 1 credit on hold." });
    if (auth.user) {
      proposeExchangeMutation.mutate({ offerId: partner.id }, {
        onError: () => toast("Demo request kept locally", { description: "Sign in with a seeded catalog offer to persist this exchange." }),
      });
    }
    navigate("sessions");
  };
  const publishSkill = (skill: string, description: string) => {
    setSkillOffers((current) => [...current, { id: Date.now(), title: skill, description: description || "A practical, student-led session built around your goals.", learners: 0 }]);
    setAddSkillOpen(false);
    toast.success("Skill offer published", { description: "Students looking for this skill can now find you." });
    if (auth.user) {
      createOfferMutation.mutate({ title: skill, description: description || "A practical, student-led session built around your goals.", category: "Other", wantsToLearn: "", availability: "Flexible" }, {
        onError: () => toast("Saved to this demo session", { description: "Your offer will persist after the database is available." }),
      });
    }
    navigate("skills");
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><span /><span /><span /></div><span>skillswap</span></div>
        <div className="campus-switcher"><div className="campus-orb">N</div><div><strong>Northbridge</strong><span>University campus</span></div><ChevronDown size={15} /></div>
        <nav className="main-nav">
          <span className="nav-label">Workspace</span>
          <button className={activeView === "home" ? "active" : ""} onClick={() => navigate("home")}><LayoutGrid size={18} />Overview</button>
          <button className={activeView === "discover" ? "active" : ""} onClick={() => navigate("discover")}><Compass size={18} />Discover<span className="nav-badge">12</span></button>
          <button className={activeView === "skills" ? "active" : ""} onClick={() => navigate("skills")}><Sparkles size={18} />My skills</button>
          <button className={activeView === "sessions" ? "active" : ""} onClick={() => navigate("sessions")}><CalendarDays size={18} />Sessions<span className="nav-badge soft">2</span></button>
          {auth.user?.role === "admin" && <button onClick={() => { window.location.href = "/admin"; }}><ShieldCheck size={18} />Admin console</button>}
        </nav>
        <div className="sidebar-bottom"><div className="streak-card"><div className="streak-icon"><Zap size={16} fill="currentColor" /></div><div><strong>4 week streak</strong><span>Keep the momentum going</span></div></div><div className="profile-mini"><Avatar initials={(auth.user?.name || "UJ").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()} accent="lime" size="sm" /><div><strong>{auth.user?.name || "Guest learner"}</strong><span>{auth.user ? "Student profile" : "Sign in to save progress"}</span></div><button aria-label={auth.user ? "Sign out" : "Sign in"} onClick={() => auth.user ? auth.logout() : startLogin()}>{auth.user ? <LogOut size={15} /> : <LogIn size={15} />}</button></div></div>
      </aside>

      <main className="main-content">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav((open) => !open)} aria-label="Toggle navigation"><Menu size={20} /></button><div className="breadcrumb"><span>Workspace</span><span>/</span><strong>{activeView === "home" ? "Overview" : activeView === "discover" ? "Discover" : activeView === "skills" ? "My skills" : "Sessions"}</strong></div><div className="topbar-actions">{!auth.user && <button className="login-button" onClick={() => startLogin()}><LogIn size={14} />Sign in</button>}{auth.user?.role === "admin" && <button className="admin-link" onClick={() => { window.location.href = "/admin"; }}><ShieldCheck size={14} />Admin</button>}<button className="icon-button notification-button" aria-label="Notifications" onClick={() => toast("You’re all caught up", { description: "No new exchange updates right now." })}><Bell size={19} /><i /></button><div className="topbar-divider" /><div className="topbar-avatar">{(auth.user?.name || "UJ").split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</div></div></header>

        <div className="page-wrap">
          {activeView === "home" && <>
            <section className="hero-row"><div><span className="eyebrow">Thursday, October 24</span><h1>Make your next skill<br /><em>exchange count.</em></h1><p className="hero-copy">Teach what you know. Learn what you need.<br />Your campus is full of people who can help.</p></div><div className="hero-orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="hero-spark spark-one"><Sparkles size={18} /></div><div className="hero-spark spark-two"><Users size={17} /></div><div className="orbit-center"><span>swap</span><strong>skills</strong></div><div className="orbit-avatar orbit-a"><Avatar initials="MC" accent="peach" size="sm" /></div><div className="orbit-avatar orbit-b"><Avatar initials="AM" accent="violet" size="sm" /></div><div className="orbit-avatar orbit-c"><Avatar initials="NW" accent="blue" size="sm" /></div></div></section>
            <section className="metrics-grid"><Metric icon={Gem} value="14" label="credits available" tone="purple" /><Metric icon={TrendingUp} value="+3" label="earned this month" tone="lime" /><Metric icon={Users} value="08" label="people in your circle" tone="peach" /><div className="goal-card"><div className="goal-top"><span>Learning goal</span><strong>68%</strong></div><div className="progress-track"><span style={{ width: "68%" }} /></div><p>2 exchanges to hit your October goal</p></div></section>
            <div className="section-heading"><div><span className="eyebrow">Curated for you</span><h2>People you might click with</h2></div><button className="text-button" onClick={() => navigate("discover")}>See all matches <ArrowRight size={15} /></button></div>
            <section className="peer-grid">{displayPeers.slice(0, 3).map((peer) => <PeerCard key={peer.id} peer={peer} onOpen={() => setSelectedPeer(peer)} isFavorite={favorites.includes(peer.id)} onFavorite={() => toggleFavorite(peer.id)} />)}</section>
            <section className="below-grid"><div className="activity-panel"><div className="panel-heading"><div><span className="eyebrow">Your rhythm</span><h2>Recent activity</h2></div><button className="icon-button"><ChevronDown size={16} /></button></div><div className="activity-list"><div className="activity-item"><div className="activity-icon earned"><Gem size={15} /></div><div><strong>You earned 1 credit</strong><span>After helping Leo with his pitch deck</span></div><time>2d</time></div><div className="activity-item"><div className="activity-icon matched"><Sparkles size={15} /></div><div><strong>New match found</strong><span>Maya wants to learn Python basics</span></div><time>4d</time></div><div className="activity-item"><div className="activity-icon booked"><CalendarDays size={15} /></div><div><strong>Session completed</strong><span>Intro to video editing with Sana</span></div><time>1w</time></div></div></div><div className="spotlight-panel"><div className="spotlight-copy"><span className="eyebrow">Campus spotlight</span><h2>Most wanted<br /><em>this week.</em></h2><p>Python basics is trending across Northbridge. You could be the person who makes it click.</p><button className="secondary-button" onClick={() => { setSearch("Python"); navigate("discover"); }}>Explore the trend <ArrowRight size={15} /></button></div><div className="spotlight-chart"><div className="chart-bars"><i style={{ height: "38%" }} /><i style={{ height: "54%" }} /><i style={{ height: "48%" }} /><i className="hot" style={{ height: "82%" }} /><i style={{ height: "66%" }} /><i style={{ height: "92%" }} /><i style={{ height: "72%" }} /></div><span>+42% interest</span></div></div></section>
          </>}

          {activeView === "discover" && <><section className="page-title-row"><div><span className="eyebrow">Find your people</span><h1>Discover exchanges.</h1><p>Browse skills, campus energy, and the next person you can learn from.</p></div><button className="primary-button" onClick={() => setAddSkillOpen(true)}><Plus size={17} />Offer a skill</button></section><section className="discover-toolbar"><div className="search-box"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search skills, names, or topics" /><kbd>/</kbd></div><div className="category-tabs">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={category === item ? "active" : ""}>{item}</button>)}</div></section><div className="results-meta"><span><strong>{filteredPeers.length}</strong> exchanges near you</span><button className="sort-button" onClick={() => setSortMode((mode) => mode === "match" ? "activity" : "match")}>{sortMode === "match" ? "Best match" : "Most experienced"} <ChevronDown size={14} /></button></div><section className="peer-grid discover-grid">{filteredPeers.map((peer) => <PeerCard key={peer.id} peer={peer} onOpen={() => setSelectedPeer(peer)} isFavorite={favorites.includes(peer.id)} onFavorite={() => toggleFavorite(peer.id)} />)}{filteredPeers.length === 0 && <div className="empty-state"><Search size={24} /><h3>No exchanges found</h3><p>Try another skill or clear the filters.</p><button className="text-button" onClick={() => { setSearch(""); setCategory("All skills"); }}>Clear search</button></div>}</section></>}

          {activeView === "skills" && <><section className="page-title-row"><div><span className="eyebrow">Your contribution</span><h1>My skills.</h1><p>Give a little knowledge, get a lot of momentum back.</p></div><button className="primary-button" onClick={() => setAddSkillOpen(true)}><Plus size={17} />Add a skill offer</button></section><section className="skill-summary"><div className="summary-large"><div className="summary-icon"><Sparkles size={20} /></div><div><strong>{visibleSkillOffers.length} active offers</strong><span>Your offers have helped 7 students so far</span></div></div><div className="summary-stat"><strong>7</strong><span>credits earned</span></div><div className="summary-stat"><strong>4.9</strong><span>average rating</span></div></section><div className="section-heading skills-heading"><div><span className="eyebrow">Published by you</span><h2>Skill offers</h2></div><span className="muted-count">{visibleSkillOffers.length} active</span></div><section className="my-skills-grid">{visibleSkillOffers.map((offer) => <div className={`my-skill-card ${offer.featured ? "featured-skill" : ""}`} key={offer.id}>{offer.featured && <div className="skill-card-glow" />}<span className={`skill-status ${offer.featured ? "" : "neutral"}`}>{offer.featured ? "Most requested" : "Open for requests"}</span><h3>{offer.title}</h3><p>{offer.description}</p><div className="skill-card-bottom"><span><Users size={14} /> {offer.learners} learners</span><span>1 credit / session</span></div></div>)}<div className="add-skill-card" onClick={() => setAddSkillOpen(true)} onKeyDown={(event) => (event.key === "Enter" || event.key === " ") && setAddSkillOpen(true)} role="button" tabIndex={0}><div className="add-icon"><Plus size={22} /></div><h3>Share another skill</h3><p>What can you make easier for someone else?</p></div></section></>}

          {activeView === "sessions" && <><section className="page-title-row"><div><span className="eyebrow">Keep the exchange moving</span><h1>Your sessions.</h1><p>Every hour shared is one more step forward.</p></div><button className="secondary-button" onClick={() => navigate("discover")}><Compass size={16} />Find an exchange</button></section><section className="session-tabs"><button className={sessionFilter === "upcoming" ? "active" : ""} onClick={() => setSessionFilter("upcoming")}>Upcoming <span>2</span></button><button className={sessionFilter === "completed" ? "active" : ""} onClick={() => setSessionFilter("completed")}>Completed <span>6</span></button><button className={sessionFilter === "requests" ? "active" : ""} onClick={() => setSessionFilter("requests")}>Requests <span>1</span></button></section><section className="session-list">{sessionList.filter((session) => sessionFilter === "upcoming" ? session.status === "upcoming" : sessionFilter === "completed" ? session.status === "completed" : session.status === "pending").map((session) => <article className="session-row" key={session.id}><div className="session-date"><strong>{session.date.split(",")[0]}</strong><span>{session.date.includes(",") ? session.date.split(",")[1] : "OCT 24"}</span></div><div className="session-person"><Avatar initials={session.initials} accent={session.accent} /><div><span className={`session-kind ${session.kind}`}>{session.kind === "learn" ? "You’re learning" : "You’re teaching"}</span><h3>{session.title}</h3><p>with {session.partner}</p></div></div><div className="session-details"><span><Clock3 size={14} />{session.time}</span><span><Users size={14} />{session.mode}</span></div><div className={`session-status ${session.status}`}>{session.status === "upcoming" ? "Confirmed" : session.status === "pending" ? "Awaiting reply" : "Completed"}</div><button className="icon-button" onClick={() => toast(session.title, { description: `${session.date} · ${session.time} · ${session.mode}` })} aria-label={`View ${session.title}`}><ArrowRight size={16} /></button></article>)}{sessionList.filter((session) => sessionFilter === "upcoming" ? session.status === "upcoming" : sessionFilter === "completed" ? session.status === "completed" : session.status === "pending").length === 0 && <div className="empty-state"><CalendarDays size={24} /><h3>No {sessionFilter} sessions</h3><p>New exchanges will appear here when they move forward.</p></div>}</section><div className="session-footer-note"><Gem size={17} /><p><strong>Exchange economics:</strong> teaching a session adds 1 credit, learning a session uses 1 credit. Everyone’s contribution keeps SkillSwap moving.</p></div><section className="credit-ledger"><div className="panel-heading"><div><span className="eyebrow">Credit trail</span><h2>Recent credit activity</h2></div><span className="muted-count">14 balance</span></div><div className="ledger-row"><span className="ledger-positive">+1</span><div><strong>Pitch deck feedback</strong><span>Teaching session · Leo Park</span></div><time>Oct 14</time></div><div className="ledger-row"><span className="ledger-negative">−1</span><div><strong>Figma foundations</strong><span>Learning session · Maya Chen</span></div><time>Today</time></div></section></>}
        </div>
      </main>
      <Modal peer={selectedPeer} onClose={() => setSelectedPeer(null)} onBook={bookExchange} />
      {addSkillOpen && <AddSkillModal onClose={() => setAddSkillOpen(false)} onSave={publishSkill} />}
    </div>
  );
}

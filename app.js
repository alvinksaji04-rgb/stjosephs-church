const { useState, useEffect, useRef } = React;

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const ADMIN_PIN = "Admin@2021";
const VIEWER_PIN = "";

const EVENT_TYPES = [
  { key: "holy_qurbana", label: "Holy Qurbana", icon: "✝️", color: "rgba(200,120,255,0.15)", border: "rgba(200,120,255,0.4)" },
  { key: "meeting",      label: "Meeting",      icon: "🔵", color: "rgba(100,150,255,0.15)", border: "rgba(100,150,255,0.4)" },
  { key: "feast",        label: "Feast Day",    icon: "🌟", color: "rgba(255,200,50,0.15)",  border: "rgba(255,200,50,0.4)"  },
  { key: "prayer",       label: "Prayer",       icon: "🙏", color: "rgba(255,150,100,0.15)", border: "rgba(255,150,100,0.4)" },
  { key: "service",      label: "Service",      icon: "🤝", color: "rgba(100,220,100,0.15)", border: "rgba(100,220,100,0.4)" },
  { key: "other",        label: "Other",        icon: "📌", color: "rgba(180,180,180,0.12)", border: "rgba(180,180,180,0.3)" },
];
function getEventType(key) { return EVENT_TYPES.find(e => e.key === key) || EVENT_TYPES[5]; }

const TRANSACTION_CATS = {
  income: ["Sunday Offering", "Feast Offering", "Donation", "Membership Fee", "Special Collection", "Other Income"],
  expense: ["Maintenance", "Electricity", "Salary", "Stationery", "Events", "Charity", "Other Expense"],
};

// ─── FIREBASE ─────────────────────────────────────────────────────────────────
function useFirebase() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      if (window.__firebase) {
        clearInterval(interval);
        const { db, ref, onValue } = window.__firebase;
        onValue(ref(db, "church"), (snap) => {
          const val = snap.val();
          if (val) { setData(val); }
          else {
            const def = { families: [], transactions: [], events: [], meetings: [], adminPin: ADMIN_PIN };
            setData(def);
            window.__firebase.set(ref(db, "church"), def);
          }
          setLoading(false);
        });
      }
    }, 200);
    return () => clearInterval(interval);
  }, []);

  async function saveData(nd) {
    if (!window.__firebase) return;
    const { db, ref, set } = window.__firebase;
    try { await set(ref(db, "church"), nd); } catch (e) { console.error(e); }
  }

  return { data, setData, saveData, loading };
}

function genId() { return Math.random().toString(36).slice(2, 9); }
function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function formatMoney(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

// ─── THEME ────────────────────────────────────────────────────────────────────
const C = {
  bg: "#0d0015",
  bg2: "#150020",
  bg3: "#1c0030",
  card: "rgba(255,255,255,0.04)",
  border: "rgba(180,120,255,0.2)",
  borderHover: "rgba(180,120,255,0.4)",
  gold: "#f0c060",
  goldLight: "#f5d080",
  purple: "#b478ff",
  purpleLight: "#cc99ff",
  purpleDark: "#7a3fbf",
  text: "#f0eaff",
  textSub: "#9b7fc0",
  textMuted: "#6b4f90",
  green: "#80e080",
  red: "#ff8080",
  blue: "#80b0ff",
};

const S = {
  app: { minHeight: "100vh", background: `linear-gradient(160deg, #0d0015 0%, #150025 40%, #0a0018 100%)`, fontFamily: "Georgia, serif", color: C.text },
  bgGlow: { position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
    backgroundImage: `radial-gradient(ellipse at 20% 10%, rgba(150,60,255,0.08) 0%, transparent 60%),
      radial-gradient(ellipse at 80% 90%, rgba(200,120,50,0.06) 0%, transparent 60%)` },
  z1: { position: "relative", zIndex: 1 },

  loginWrap: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 24, position: "relative", zIndex: 1 },
  crossCircle: { width: 100, height: 100, borderRadius: "50%", border: "2px solid rgba(180,120,255,0.4)", background: "rgba(180,120,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16, fontSize: 44, boxShadow: "0 0 40px rgba(150,60,255,0.2)" },
  appName: { fontSize: 20, fontWeight: "bold", color: C.gold, textAlign: "center", letterSpacing: 1, marginBottom: 2 },
  appSub: { fontSize: 12, color: C.textSub, textAlign: "center", marginBottom: 4, letterSpacing: 2 },
  appMotto: { fontSize: 10, color: C.textMuted, textAlign: "center", marginBottom: 28, letterSpacing: 3, textTransform: "uppercase" },
  loginCard: { background: "rgba(180,120,255,0.06)", border: `1px solid ${C.border}`, borderRadius: 20, padding: 24, width: "100%", maxWidth: 340, backdropFilter: "blur(10px)" },
  loginTabRow: { display: "flex", gap: 8, marginBottom: 20 },
  loginTab: (a) => ({ flex: 1, padding: "8px 0", borderRadius: 10, border: "1px solid", borderColor: a ? C.purple : "rgba(180,120,255,0.2)", background: a ? "rgba(180,120,255,0.15)" : "transparent", color: a ? C.purpleLight : C.textMuted, fontSize: 12, cursor: "pointer", fontFamily: "Georgia,serif" }),
  label: { fontSize: 11, color: C.textSub, marginBottom: 6, display: "block", letterSpacing: 1, textTransform: "uppercase" },
  input: { width: "100%", padding: "10px 14px", borderRadius: 10, border: `1px solid ${C.border}`, background: "rgba(0,0,0,0.3)", color: C.text, fontSize: 14, fontFamily: "Georgia,serif", outline: "none", boxSizing: "border-box", marginBottom: 14 },
  btn: (v = "primary") => ({
    width: "100%", padding: "12px 0", borderRadius: 10, border: "none",
    background: v === "primary" ? `linear-gradient(135deg, #7a3fbf, #b478ff)` : v === "gold" ? `linear-gradient(135deg, #c8870a, #f0c060)` : v === "danger" ? "rgba(200,60,60,0.2)" : "rgba(255,255,255,0.07)",
    color: v === "primary" ? "#fff" : v === "gold" ? "#1a0800" : v === "danger" ? C.red : C.text,
    fontFamily: "Georgia,serif", fontSize: 14, fontWeight: "bold", cursor: "pointer", marginBottom: 8,
    boxShadow: v === "primary" ? "0 4px 20px rgba(150,60,255,0.3)" : "none",
  }),
  err: { color: C.red, fontSize: 12, marginBottom: 10, textAlign: "center" },

  topBar: { background: "rgba(13,0,21,0.85)", borderBottom: `1px solid ${C.border}`, padding: "12px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)" },
  topTitle: { fontSize: 14, color: C.gold, fontWeight: "bold", letterSpacing: 0.5 },
  topRole: { fontSize: 9, color: C.textMuted, letterSpacing: 2, textTransform: "uppercase" },
  iconBtn: { background: "none", border: "none", color: C.textMuted, cursor: "pointer", padding: 6, display: "flex", alignItems: "center", borderRadius: 8 },

  nav: { display: "flex", gap: 4, padding: "10px 12px", background: "rgba(0,0,0,0.3)", borderBottom: `1px solid ${C.border}`, overflowX: "auto" },
  navBtn: (a) => ({ display: "flex", alignItems: "center", gap: 5, padding: "7px 12px", borderRadius: 20, border: "1px solid", whiteSpace: "nowrap", cursor: "pointer", fontFamily: "Georgia,serif", fontSize: 11, transition: "all 0.2s",
    borderColor: a ? C.purple : "transparent", background: a ? "rgba(180,120,255,0.15)" : "transparent", color: a ? C.purpleLight : C.textMuted }),

  section: { padding: "16px 14px" },
  sectionTitle: { fontSize: 17, color: C.gold, fontWeight: "bold", marginBottom: 14, paddingBottom: 8, borderBottom: `1px solid rgba(240,192,96,0.2)` },

  card: { background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 10, backdropFilter: "blur(4px)" },
  cardTitle: { fontSize: 14, color: C.purpleLight, fontWeight: "bold", marginBottom: 4 },
  cardSub: { fontSize: 12, color: C.textSub },

  badge: (c) => ({
    display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 10, fontWeight: "bold",
    background: c === "green" ? "rgba(80,200,80,0.15)" : c === "red" ? "rgba(200,60,60,0.15)" : c === "gold" ? "rgba(240,192,96,0.15)" : c === "purple" ? "rgba(180,120,255,0.15)" : "rgba(180,180,180,0.1)",
    color: c === "green" ? C.green : c === "red" ? C.red : c === "gold" ? C.gold : c === "purple" ? C.purpleLight : C.textSub,
    border: `1px solid ${c === "green" ? "rgba(80,200,80,0.3)" : c === "red" ? "rgba(200,60,60,0.3)" : c === "gold" ? "rgba(240,192,96,0.3)" : c === "purple" ? "rgba(180,120,255,0.3)" : "rgba(180,180,180,0.2)"}`,
  }),

  smallBtn: (c = "purple") => ({
    padding: "5px 10px", borderRadius: 8, border: "1px solid", cursor: "pointer", fontFamily: "Georgia,serif", fontSize: 11, display: "flex", alignItems: "center", gap: 4, background: "transparent",
    borderColor: c === "red" ? "rgba(200,60,60,0.4)" : c === "green" ? "rgba(80,200,80,0.4)" : c === "gold" ? "rgba(240,192,96,0.4)" : "rgba(180,120,255,0.4)",
    color: c === "red" ? C.red : c === "green" ? C.green : c === "gold" ? C.gold : C.purple,
  }),

  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, backdropFilter: "blur(4px)" },
  modal: { background: "#110018", border: `1px solid ${C.borderHover}`, borderRadius: 20, padding: 22, width: "100%", maxWidth: 400, maxHeight: "88vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(150,60,255,0.2)" },
  modalTitle: { fontSize: 15, color: C.gold, fontWeight: "bold", marginBottom: 16 },
  row: { display: "flex", gap: 8, alignItems: "center" },

  memberAvatar: { width: 46, height: 46, borderRadius: "50%", border: `2px solid rgba(180,120,255,0.3)`, background: "rgba(180,120,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, color: C.purple, fontWeight: "bold", flexShrink: 0 },
  familyCard: { background: "rgba(180,120,255,0.04)", border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, marginBottom: 10 },

  statCard: { background: "rgba(180,120,255,0.06)", border: `1px solid ${C.border}`, borderRadius: 14, padding: 14, textAlign: "center" },
  statNum: { fontSize: 24, fontWeight: "bold", color: C.gold },
  statLabel: { fontSize: 11, color: C.textSub, marginTop: 2 },

  calGrid: { display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 2, marginTop: 8 },
  calDay: { textAlign: "center", fontSize: 10, color: C.textMuted, padding: "4px 0" },
  calCell: (hasEvent, isToday, et) => ({
    textAlign: "center", padding: "6px 2px", borderRadius: 6, fontSize: 12,
    cursor: (hasEvent || isToday) ? "pointer" : "default",
    background: isToday ? "rgba(180,120,255,0.2)" : hasEvent ? getEventType(et).color : "transparent",
    color: isToday ? C.purpleLight : hasEvent ? C.text : C.textMuted,
    border: isToday ? `1px solid rgba(180,120,255,0.5)` : hasEvent ? `1px solid ${getEventType(et).border}` : "1px solid transparent",
    fontWeight: (hasEvent || isToday) ? "bold" : "normal",
  }),

  txIncome: { borderLeft: "3px solid rgba(80,200,80,0.5)" },
  txExpense: { borderLeft: "3px solid rgba(255,80,80,0.5)" },
};

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = {
  logout: <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  plus: <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>,
  edit: <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash: <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/></svg>,
  x: <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  chevron: (d) => <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polyline points={d === "up" ? "18 15 12 9 6 15" : "6 9 12 15 18 9"}/></svg>,
};

// ─── FIREBASE HOOK ─────────────────────────────────────────────────────────────
function App() {
  const { data, setData, saveData, loading } = useFirebase();
  const [session, setSession] = useState(null);
  const [tab, setTab] = useState("home");
  const [modal, setModal] = useState(null);

  function upd(fn) {
    setData(prev => {
      const nd = JSON.parse(JSON.stringify(prev));
      fn(nd);
      saveData(nd);
      return nd;
    });
  }

  if (loading) return <LoadingScreen />;
  if (!session) return <LoginScreen data={data} setSession={setSession} />;

  const isAdmin = session.role === "admin";

  return (
    <div style={S.app}>
      <div style={S.bgGlow} />
      <div style={S.z1}>
        {/* Top Bar */}
        <div style={S.topBar}>
          <div>
            <div style={S.topTitle}>✝ St. Joseph's Church</div>
            <div style={S.topRole}>{isAdmin ? "Administrator" : "Viewer"}</div>
          </div>
          <button style={S.iconBtn} onClick={() => setSession(null)}>{Icon.logout}</button>
        </div>

        {/* Nav */}
        <div style={S.nav}>
          {[
            { id: "home",      label: "Home",      icon: "🏠" },
            { id: "families",  label: "Families",  icon: "👨‍👩‍👧" },
            { id: "finance",   label: "Finance",   icon: "💰" },
            { id: "events",    label: "Calendar",  icon: "📅" },
            { id: "meetings",  label: "Meetings",  icon: "📋" },
            { id: "reports",   label: "Reports",   icon: "📊" },
            ...(isAdmin ? [{ id: "settings", label: "Settings", icon: "⚙️" }] : []),
          ].map(t => (
            <button key={t.id} style={S.navBtn(tab === t.id)} onClick={() => setTab(t.id)}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={S.section}>
          {tab === "home"     && <HomeTab data={data} isAdmin={isAdmin} setModal={setModal} setTab={setTab} />}
          {tab === "families" && <FamiliesTab data={data} isAdmin={isAdmin} upd={upd} setModal={setModal} />}
          {tab === "finance"  && <FinanceTab data={data} isAdmin={isAdmin} upd={upd} setModal={setModal} />}
          {tab === "events"   && <EventsTab data={data} isAdmin={isAdmin} upd={upd} setModal={setModal} />}
          {tab === "meetings" && <MeetingsTab data={data} isAdmin={isAdmin} upd={upd} setModal={setModal} />}
          {tab === "reports"  && <ReportsTab data={data} />}
          {tab === "settings" && isAdmin && <SettingsTab data={data} upd={upd} setModal={setModal} />}
        </div>
      </div>

      {modal && <ModalRouter modal={modal} setModal={setModal} data={data} upd={upd} isAdmin={isAdmin} />}
    </div>
  );
}

// ─── LOADING ──────────────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div style={{ ...S.loginWrap, gap: 12 }}>
      <div style={S.bgGlow} />
      <div style={{ fontSize: 50 }}>✝</div>
      <div style={{ color: C.gold, fontSize: 16 }}>St. Joseph's Church</div>
      <div style={{ color: C.textMuted, fontSize: 13 }}>Connecting...</div>
    </div>
  );
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
function LoginScreen({ data, setSession }) {
  const [tab, setTab] = useState("admin");
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");

  return (
    <div style={S.app}>
      <div style={S.bgGlow} />
      <div style={S.loginWrap}>
        <div style={{ width: 110, height: 110, borderRadius: "50%", border: "2px solid rgba(180,120,255,0.4)", overflow: "hidden", marginBottom: 16, boxShadow: "0 0 40px rgba(150,60,255,0.2)" }}>
          <img src="icon.jpg" alt="St. Joseph's" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={S.appName}>ST. JOSEPH'S ORTHODOX CHURCH</div>
        <div style={S.appSub}>Tughlakabad, New Delhi</div>
        <div style={S.appMotto}>Worship • Community • Service</div>

        <div style={S.loginCard}>
          <div style={S.loginTabRow}>
            {["admin", "viewer"].map(t => (
              <button key={t} style={S.loginTab(tab === t)} onClick={() => { setTab(t); setErr(""); setPin(""); }}>
                {t === "admin" ? "🔐 Admin" : "👁 Viewer"}
              </button>
            ))}
          </div>

          {tab === "admin" ? (
            <>
              <label style={S.label}>Admin PIN</label>
              <input style={S.input} type="password" placeholder="Enter PIN"
                value={pin} onChange={e => setPin(e.target.value)}
                onKeyDown={e => e.key === "Enter" && (pin === (data?.adminPin || ADMIN_PIN) ? setSession({ role: "admin" }) : setErr("Wrong PIN!"))} />
              {err && <div style={S.err}>{err}</div>}
              <button style={S.btn()} onClick={() => {
                if (pin === (data?.adminPin || ADMIN_PIN)) setSession({ role: "admin" });
                else setErr("Wrong PIN!");
              }}>Login as Admin</button>
            </>
          ) : (
            <>
              <p style={{ fontSize: 12, color: C.textSub, marginBottom: 16 }}>View-only access. No PIN required.</p>
              <button style={S.btn()} onClick={() => setSession({ role: "viewer" })}>Enter as Viewer</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── HOME TAB ─────────────────────────────────────────────────────────────────
function HomeTab({ data, isAdmin, setModal, setTab }) {
  const families = data.families || [];
  const members = families.flatMap(f => f.members || []);
  const txns = data.transactions || [];
  const totalIncome = txns.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = txns.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;

  const today = new Date(); today.setHours(0,0,0,0);
  const upcoming = (data.events || [])
    .filter(e => new Date(e.date) >= today)
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  return (
    <>
      {/* Hero */}
      <div style={{ ...S.card, background: "linear-gradient(135deg, rgba(180,120,255,0.12), rgba(240,192,96,0.08))", border: "1px solid rgba(180,120,255,0.3)", marginBottom: 16, textAlign: "center", padding: 20 }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", overflow: "hidden", margin: "0 auto 10px", border: "2px solid rgba(180,120,255,0.3)", boxShadow: "0 0 30px rgba(150,60,255,0.15)" }}>
          <img src="icon.jpg" alt="logo" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ fontSize: 16, color: C.gold, fontWeight: "bold", marginBottom: 4 }}>St. Joseph's Orthodox Church</div>
        <div style={{ fontSize: 11, color: C.textSub, letterSpacing: 2 }}>TUGHLAKABAD • NEW DELHI</div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
        <div style={S.statCard}>
          <div style={{ fontSize: 22 }}>👨‍👩‍👧</div>
          <div style={S.statNum}>{families.length}</div>
          <div style={S.statLabel}>Families</div>
        </div>
        <div style={S.statCard}>
          <div style={{ fontSize: 22 }}>👥</div>
          <div style={S.statNum}>{members.length}</div>
          <div style={S.statLabel}>Members</div>
        </div>
        <div style={{ ...S.statCard, background: balance >= 0 ? "rgba(80,200,80,0.06)" : "rgba(200,60,60,0.06)" }}>
          <div style={{ fontSize: 22 }}>💰</div>
          <div style={{ ...S.statNum, color: balance >= 0 ? C.green : C.red }}>{formatMoney(balance)}</div>
          <div style={S.statLabel}>Balance</div>
        </div>
        <div style={S.statCard}>
          <div style={{ fontSize: 22 }}>📋</div>
          <div style={S.statNum}>{(data.meetings || []).length}</div>
          <div style={S.statLabel}>Meetings</div>
        </div>
      </div>

      {/* Upcoming Events */}
      {upcoming.length > 0 && (
        <>
          <div style={S.sectionTitle}>📅 Upcoming Events</div>
          {upcoming.map(ev => {
            const et = getEventType(ev.type);
            const evDate = new Date(ev.date);
            const diff = Math.ceil((evDate - today) / 86400000);
            return (
              <div key={ev.id} style={{ ...S.card, borderLeft: `3px solid ${et.border}`, padding: "12px 14px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <span style={{ fontSize: 22 }}>{et.icon}</span>
                    <div>
                      <div style={{ fontSize: 13, color: C.text, fontWeight: "bold" }}>{ev.title}</div>
                      <div style={{ fontSize: 11, color: C.textSub }}>{formatDate(ev.date)}</div>
                    </div>
                  </div>
                  <span style={S.badge(diff === 0 ? "green" : "purple")}>
                    {diff === 0 ? "Today!" : diff === 1 ? "Tomorrow" : `In ${diff} days`}
                  </span>
                </div>
              </div>
            );
          })}
        </>
      )}
    </>
  );
}

// ─── FAMILIES TAB ─────────────────────────────────────────────────────────────
function FamiliesTab({ data, isAdmin, upd, setModal }) {
  const [expandedFamily, setExpandedFamily] = useState(null);
  const [search, setSearch] = useState("");
  const families = (data.families || []).filter(f =>
    f.name?.toLowerCase().includes(search.toLowerCase()) ||
    (f.members || []).some(m => m.name?.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={S.sectionTitle}>👨‍👩‍👧 Families ({data.families?.length || 0})</div>
        {isAdmin && <button style={S.smallBtn()} onClick={() => setModal({ type: "addFamily" })}>{Icon.plus} Add</button>}
      </div>

      <input style={{ ...S.input, marginBottom: 12 }} placeholder="🔍 Search family or member..." value={search} onChange={e => setSearch(e.target.value)} />

      {families.length === 0 && <div style={{ textAlign: "center", color: C.textMuted, padding: 40 }}>No families yet.</div>}

      {families.map(fam => {
        const isExpanded = expandedFamily === fam.id;
        const members = fam.members || [];
        return (
          <div key={fam.id} style={S.familyCard}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }} onClick={() => setExpandedFamily(isExpanded ? null : fam.id)}>
              <div style={{ ...S.memberAvatar, width: 50, height: 50, fontSize: 20 }}>🏠</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, color: C.text, fontWeight: "bold" }}>{fam.name} Family</div>
                <div style={{ fontSize: 11, color: C.textSub }}>{members.length} member{members.length !== 1 ? "s" : ""}{fam.address ? ` • ${fam.address}` : ""}</div>
                {fam.phone && <div style={{ fontSize: 11, color: C.textMuted }}>📞 {fam.phone}</div>}
              </div>
              <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                {isAdmin && (
                  <>
                    <button style={S.smallBtn()} onClick={e => { e.stopPropagation(); setModal({ type: "editFamily", family: fam }); }}>{Icon.edit}</button>
                    <button style={S.smallBtn("red")} onClick={e => { e.stopPropagation(); setModal({ type: "deleteFamily", family: fam }); }}>{Icon.trash}</button>
                  </>
                )}
                <span style={{ color: C.textMuted }}>{Icon.chevron(isExpanded ? "up" : "down")}</span>
              </div>
            </div>

            {isExpanded && (
              <div style={{ marginTop: 12, borderTop: `1px solid ${C.border}`, paddingTop: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <div style={{ fontSize: 12, color: C.textSub, letterSpacing: 1 }}>MEMBERS</div>
                  {isAdmin && <button style={S.smallBtn()} onClick={() => setModal({ type: "addMember", familyId: fam.id })}>{Icon.plus} Add Member</button>}
                </div>
                {members.length === 0 && <div style={{ fontSize: 12, color: C.textMuted }}>No members added yet.</div>}
                {members.map(m => (
                  <div key={m.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: `1px solid rgba(180,120,255,0.08)` }}>
                    <div style={S.memberAvatar}>{m.name?.[0]?.toUpperCase() || "?"}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, color: C.text, fontWeight: "bold" }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: C.textSub }}>{m.relation || ""}{m.dob ? ` • DOB: ${formatDate(m.dob)}` : ""}</div>
                      {m.phone && <div style={{ fontSize: 11, color: C.textMuted }}>📞 {m.phone}</div>}
                    </div>
                    {isAdmin && (
                      <div style={{ display: "flex", gap: 4 }}>
                        <button style={S.smallBtn()} onClick={() => setModal({ type: "editMember", familyId: fam.id, member: m })}>{Icon.edit}</button>
                        <button style={S.smallBtn("red")} onClick={() => upd(d => {
                          const fi = d.families.findIndex(f => f.id === fam.id);
                          if (fi > -1) d.families[fi].members = d.families[fi].members.filter(x => x.id !== m.id);
                        })}>{Icon.trash}</button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

// ─── FINANCE TAB ──────────────────────────────────────────────────────────────
function FinanceTab({ data, isAdmin, upd, setModal }) {
  const [filter, setFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const txns = data.transactions || [];

  const months = [...new Set(txns.map(t => t.date?.slice(0, 7)))].sort().reverse();

  const filtered = txns.filter(t => {
    if (filter !== "all" && t.type !== filter) return false;
    if (monthFilter !== "all" && t.date?.slice(0, 7) !== monthFilter) return false;
    return true;
  }).sort((a, b) => new Date(b.date) - new Date(a.date));

  const totalIncome = txns.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = txns.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);
  const balance = totalIncome - totalExpense;

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={S.sectionTitle}>💰 Finance</div>
        {isAdmin && <button style={S.smallBtn()} onClick={() => setModal({ type: "addTransaction" })}>{Icon.plus} Add</button>}
      </div>

      {/* Summary */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 16 }}>
        <div style={{ ...S.statCard, background: "rgba(80,200,80,0.06)", border: "1px solid rgba(80,200,80,0.2)" }}>
          <div style={{ fontSize: 11, color: C.green }}>Income</div>
          <div style={{ fontSize: 14, color: C.green, fontWeight: "bold" }}>{formatMoney(totalIncome)}</div>
        </div>
        <div style={{ ...S.statCard, background: "rgba(200,60,60,0.06)", border: "1px solid rgba(200,60,60,0.2)" }}>
          <div style={{ fontSize: 11, color: C.red }}>Expense</div>
          <div style={{ fontSize: 14, color: C.red, fontWeight: "bold" }}>{formatMoney(totalExpense)}</div>
        </div>
        <div style={{ ...S.statCard, background: balance >= 0 ? "rgba(80,200,80,0.06)" : "rgba(200,60,60,0.06)", border: `1px solid ${balance >= 0 ? "rgba(80,200,80,0.2)" : "rgba(200,60,60,0.2)"}` }}>
          <div style={{ fontSize: 11, color: balance >= 0 ? C.green : C.red }}>Balance</div>
          <div style={{ fontSize: 14, color: balance >= 0 ? C.green : C.red, fontWeight: "bold" }}>{formatMoney(balance)}</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap" }}>
        {["all", "income", "expense"].map(f => (
          <button key={f} style={S.navBtn(filter === f)} onClick={() => setFilter(f)}>
            {f === "all" ? "All" : f === "income" ? "✅ Income" : "❌ Expense"}
          </button>
        ))}
      </div>

      {months.length > 0 && (
        <select style={{ ...S.input, marginBottom: 12 }} value={monthFilter} onChange={e => setMonthFilter(e.target.value)}>
          <option value="all">All Months</option>
          {months.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      )}

      {filtered.length === 0 && <div style={{ textAlign: "center", color: C.textMuted, padding: 40 }}>No transactions yet.</div>}

      {filtered.map(tx => (
        <div key={tx.id} style={{ ...S.card, ...(tx.type === "income" ? S.txIncome : S.txExpense) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}>
                <span style={S.badge(tx.type === "income" ? "green" : "red")}>{tx.type === "income" ? "Income" : "Expense"}</span>
                <span style={{ ...S.badge("purple"), fontSize: 10 }}>{tx.category}</span>
              </div>
              <div style={{ fontSize: 14, color: C.text, fontWeight: "bold" }}>{formatMoney(tx.amount)}</div>
              {tx.note && <div style={{ fontSize: 12, color: C.textSub, marginTop: 2 }}>{tx.note}</div>}
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 2 }}>{formatDate(tx.date)}</div>
            </div>
            {isAdmin && (
              <button style={S.smallBtn("red")} onClick={() => upd(d => { d.transactions = d.transactions.filter(t => t.id !== tx.id); })}>{Icon.trash}</button>
            )}
          </div>
        </div>
      ))}
    </>
  );
}

// ─── EVENTS / CALENDAR TAB ────────────────────────────────────────────────────
function EventsTab({ data, isAdmin, upd, setModal }) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [selectedDay, setSelectedDay] = useState(null);
  const events = data.events || [];

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthNames = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  function getEventsForDay(d) {
    const ds = `${viewYear}-${String(viewMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    return events.filter(e => e.date === ds);
  }

  const selectedDateStr = selectedDay ? `${viewYear}-${String(viewMonth+1).padStart(2,"0")}-${String(selectedDay).padStart(2,"0")}` : null;
  const selectedEvents = selectedDateStr ? events.filter(e => e.date === selectedDateStr) : [];

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <button style={S.iconBtn} onClick={() => { if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y-1); } else setViewMonth(m => m-1); }}>◀</button>
        <div style={{ color: C.gold, fontWeight: "bold", fontSize: 15 }}>{monthNames[viewMonth]} {viewYear}</div>
        <button style={S.iconBtn} onClick={() => { if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y+1); } else setViewMonth(m => m+1); }}>▶</button>
      </div>

      <div style={S.calGrid}>
        {dayNames.map(d => <div key={d} style={S.calDay}>{d}</div>)}
        {Array(firstDay).fill(null).map((_,i) => <div key={"e"+i} />)}
        {Array(daysInMonth).fill(null).map((_,i) => {
          const day = i+1;
          const dayEvs = getEventsForDay(day);
          const isToday = today.getDate()===day && today.getMonth()===viewMonth && today.getFullYear()===viewYear;
          return (
            <div key={day} style={S.calCell(dayEvs.length>0, isToday, dayEvs[0]?.type)}
              onClick={() => (dayEvs.length>0||isAdmin) ? setSelectedDay(day) : null}>
              {day}
              {dayEvs.length>0 && <div style={{fontSize:8,marginTop:1}}>{dayEvs.map(e=>getEventType(e.type).icon).join("")}</div>}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
        {EVENT_TYPES.map(et => <span key={et.key} style={{ fontSize: 10, color: C.textMuted }}>{et.icon} {et.label}</span>)}
      </div>

      {selectedDay && (
        <div style={{ ...S.card, marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <div style={{ color: C.gold, fontWeight: "bold" }}>{formatDate(selectedDateStr)}</div>
            {isAdmin && <button style={S.smallBtn()} onClick={() => setModal({ type: "addEvent", date: selectedDateStr })}>{Icon.plus} Add</button>}
          </div>
          {selectedEvents.length === 0 && <div style={{ color: C.textMuted, fontSize: 12 }}>No events.{isAdmin ? " Add one!" : ""}</div>}
          {selectedEvents.map(ev => {
            const et = getEventType(ev.type);
            return (
              <div key={ev.id} style={{ borderTop: `1px solid ${C.border}`, paddingTop: 10, marginTop: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <span style={{ ...S.badge("purple"), background: et.color, borderColor: et.border }}>{et.icon} {et.label}</span>
                  {isAdmin && <button style={S.smallBtn("red")} onClick={() => upd(d => { d.events = d.events.filter(e => e.id !== ev.id); })}>{Icon.trash}</button>}
                </div>
                <div style={{ fontSize: 14, color: C.text, fontWeight: "bold", marginTop: 6 }}>{ev.title}</div>
                {ev.time && <div style={{ fontSize: 11, color: C.textSub }}>🕐 {ev.time}</div>}
                {ev.venue && <div style={{ fontSize: 11, color: C.textSub }}>📍 {ev.venue}</div>}
                {ev.brief && <div style={{ fontSize: 12, color: C.textSub, marginTop: 6 }}>{ev.brief}</div>}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

// ─── MEETINGS TAB ─────────────────────────────────────────────────────────────
function MeetingsTab({ data, isAdmin, upd, setModal }) {
  const meetings = [...(data.meetings || [])].reverse();
  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <div style={S.sectionTitle}>📋 Meetings ({meetings.length})</div>
        {isAdmin && <button style={S.smallBtn()} onClick={() => setModal({ type: "addMeeting" })}>{Icon.plus} Add</button>}
      </div>
      {meetings.length === 0 && <div style={{ textAlign: "center", color: C.textMuted, padding: 40 }}>No meetings yet.</div>}
      {meetings.map(m => (
        <div key={m.id} style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <span style={S.badge("purple")}>📋 Meeting</span>
              <div style={{ fontSize: 14, color: C.text, fontWeight: "bold", marginTop: 6 }}>{m.title}</div>
              <div style={{ fontSize: 11, color: C.textSub }}>{formatDate(m.date)}{m.venue ? ` • ${m.venue}` : ""}</div>
            </div>
            {isAdmin && (
              <div style={{ display: "flex", gap: 4 }}>
                <button style={S.smallBtn()} onClick={() => setModal({ type: "editMeeting", meeting: m })}>{Icon.edit}</button>
                <button style={S.smallBtn("red")} onClick={() => upd(d => { d.meetings = d.meetings.filter(x => x.id !== m.id); })}>{Icon.trash}</button>
              </div>
            )}
          </div>
          {m.brief && <div style={{ fontSize: 12, color: C.textSub, marginTop: 10, borderTop: `1px solid ${C.border}`, paddingTop: 8 }}>{m.brief}</div>}
          {m.decisions?.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 10, color: C.textMuted, letterSpacing: 1, marginBottom: 4 }}>DECISIONS:</div>
              {m.decisions.map((d, i) => (
                <div key={i} style={{ fontSize: 12, color: C.text, display: "flex", gap: 6, marginBottom: 3 }}>
                  <span style={{ color: C.purple }}>•</span>{d}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </>
  );
}

// ─── REPORTS TAB ──────────────────────────────────────────────────────────────
function ReportsTab({ data }) {
  const txns = data.transactions || [];
  const families = data.families || [];
  const members = families.flatMap(f => f.members || []);

  const totalIncome = txns.filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = txns.filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);

  // Category breakdown
  const incomeBycat = {};
  const expBycat = {};
  txns.filter(t => t.type === "income").forEach(t => { incomeBycat[t.category] = (incomeBycat[t.category] || 0) + Number(t.amount); });
  txns.filter(t => t.type === "expense").forEach(t => { expBycat[t.category] = (expBycat[t.category] || 0) + Number(t.amount); });

  // Monthly summary
  const monthly = {};
  txns.forEach(t => {
    const m = t.date?.slice(0, 7);
    if (!m) return;
    if (!monthly[m]) monthly[m] = { income: 0, expense: 0 };
    monthly[m][t.type] += Number(t.amount);
  });
  const monthlyArr = Object.entries(monthly).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6);

  return (
    <>
      <div style={S.sectionTitle}>📊 Reports & Summary</div>

      {/* Overall */}
      <div style={{ ...S.card, background: "linear-gradient(135deg,rgba(180,120,255,0.08),rgba(240,192,96,0.05))" }}>
        <div style={S.cardTitle}>Overall Summary</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
          {[
            { label: "Families", val: families.length, icon: "👨‍👩‍👧" },
            { label: "Members", val: members.length, icon: "👥" },
            { label: "Total Income", val: formatMoney(totalIncome), icon: "✅", color: C.green },
            { label: "Total Expense", val: formatMoney(totalExpense), icon: "❌", color: C.red },
            { label: "Balance", val: formatMoney(totalIncome - totalExpense), icon: "💰", color: totalIncome >= totalExpense ? C.green : C.red },
            { label: "Meetings", val: (data.meetings || []).length, icon: "📋" },
          ].map(s => (
            <div key={s.label} style={{ padding: "8px 0" }}>
              <div style={{ fontSize: 11, color: C.textMuted }}>{s.icon} {s.label}</div>
              <div style={{ fontSize: 15, fontWeight: "bold", color: s.color || C.text, marginTop: 2 }}>{s.val}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly breakdown */}
      {monthlyArr.length > 0 && (
        <>
          <div style={{ ...S.sectionTitle, marginTop: 16 }}>Monthly Breakdown</div>
          {monthlyArr.map(([month, vals]) => (
            <div key={month} style={S.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontSize: 13, color: C.text, fontWeight: "bold" }}>{month}</div>
                <span style={S.badge(vals.income >= vals.expense ? "green" : "red")}>
                  {formatMoney(vals.income - vals.expense)}
                </span>
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 8 }}>
                <div style={{ fontSize: 12, color: C.green }}>↑ {formatMoney(vals.income)}</div>
                <div style={{ fontSize: 12, color: C.red }}>↓ {formatMoney(vals.expense)}</div>
              </div>
            </div>
          ))}
        </>
      )}

      {/* Income categories */}
      {Object.keys(incomeBycat).length > 0 && (
        <>
          <div style={{ ...S.sectionTitle, marginTop: 16 }}>Income by Category</div>
          {Object.entries(incomeBycat).sort((a,b)=>b[1]-a[1]).map(([cat, amt]) => (
            <div key={cat} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 13, color: C.text }}>{cat}</span>
              <span style={{ fontSize: 13, color: C.green, fontWeight: "bold" }}>{formatMoney(amt)}</span>
            </div>
          ))}
        </>
      )}

      {/* Expense categories */}
      {Object.keys(expBycat).length > 0 && (
        <>
          <div style={{ ...S.sectionTitle, marginTop: 16 }}>Expense by Category</div>
          {Object.entries(expBycat).sort((a,b)=>b[1]-a[1]).map(([cat, amt]) => (
            <div key={cat} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${C.border}` }}>
              <span style={{ fontSize: 13, color: C.text }}>{cat}</span>
              <span style={{ fontSize: 13, color: C.red, fontWeight: "bold" }}>{formatMoney(amt)}</span>
            </div>
          ))}
        </>
      )}
    </>
  );
}

// ─── SETTINGS TAB ─────────────────────────────────────────────────────────────
function SettingsTab({ data, upd, setModal }) {
  return (
    <>
      <div style={S.sectionTitle}>⚙️ Settings</div>
      <div style={S.card}>
        <div style={S.cardTitle}>Change Admin PIN</div>
        <div style={S.cardSub}>Update the administrator access PIN</div>
        <div style={{ marginTop: 12 }}>
          <button style={S.smallBtn()} onClick={() => setModal({ type: "changePin" })}>Change PIN</button>
        </div>
      </div>
      <div style={S.card}>
        <div style={S.cardTitle}>Current Admin PIN</div>
        <div style={{ marginTop: 8, fontSize: 16, color: C.purple, fontWeight: "bold" }}>{data.adminPin || ADMIN_PIN}</div>
        <div style={S.cardSub}>Share only with authorized administrators.</div>
      </div>
    </>
  );
}

// ─── MODAL ROUTER ─────────────────────────────────────────────────────────────
function ModalRouter({ modal, setModal, data, upd }) {
  const close = () => setModal(null);
  if (modal.type === "addFamily") return <AddFamilyModal close={close} upd={upd} />;
  if (modal.type === "editFamily") return <EditFamilyModal close={close} upd={upd} family={modal.family} />;
  if (modal.type === "deleteFamily") return <DeleteFamilyModal close={close} upd={upd} family={modal.family} />;
  if (modal.type === "addMember") return <AddMemberModal close={close} upd={upd} familyId={modal.familyId} />;
  if (modal.type === "editMember") return <EditMemberModal close={close} upd={upd} familyId={modal.familyId} member={modal.member} />;
  if (modal.type === "addTransaction") return <AddTransactionModal close={close} upd={upd} />;
  if (modal.type === "addEvent") return <AddEventModal close={close} upd={upd} date={modal.date} />;
  if (modal.type === "addMeeting") return <AddMeetingModal close={close} upd={upd} />;
  if (modal.type === "editMeeting") return <EditMeetingModal close={close} upd={upd} meeting={modal.meeting} />;
  if (modal.type === "changePin") return <ChangePinModal close={close} upd={upd} data={data} />;
  return null;
}

// ─── MODAL WRAPPER ────────────────────────────────────────────────────────────
function ModalWrap({ title, close, children }) {
  return (
    <div style={S.overlay} onClick={e => e.target === e.currentTarget && close()}>
      <div style={S.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={S.modalTitle}>{title}</div>
          <button style={S.iconBtn} onClick={close}>{Icon.x}</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────
function AddFamilyModal({ close, upd }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  function submit() {
    if (!name) return;
    upd(d => { if (!d.families) d.families = []; d.families.push({ id: genId(), name, address, phone, members: [] }); });
    close();
  }
  return (
    <ModalWrap title="Add Family" close={close}>
      <label style={S.label}>Family Name *</label>
      <input style={S.input} placeholder="e.g. Thomas" value={name} onChange={e => setName(e.target.value)} />
      <label style={S.label}>Address</label>
      <input style={S.input} placeholder="House address" value={address} onChange={e => setAddress(e.target.value)} />
      <label style={S.label}>Phone</label>
      <input style={S.input} placeholder="Contact number" value={phone} onChange={e => setPhone(e.target.value)} />
      <button style={S.btn()} onClick={submit}>Add Family</button>
    </ModalWrap>
  );
}

function EditFamilyModal({ close, upd, family }) {
  const [name, setName] = useState(family.name);
  const [address, setAddress] = useState(family.address || "");
  const [phone, setPhone] = useState(family.phone || "");
  function submit() {
    upd(d => { const i = d.families.findIndex(f => f.id === family.id); if (i > -1) { d.families[i].name = name; d.families[i].address = address; d.families[i].phone = phone; } });
    close();
  }
  return (
    <ModalWrap title="Edit Family" close={close}>
      <label style={S.label}>Family Name</label>
      <input style={S.input} value={name} onChange={e => setName(e.target.value)} />
      <label style={S.label}>Address</label>
      <input style={S.input} value={address} onChange={e => setAddress(e.target.value)} />
      <label style={S.label}>Phone</label>
      <input style={S.input} value={phone} onChange={e => setPhone(e.target.value)} />
      <button style={S.btn()} onClick={submit}>Save Changes</button>
    </ModalWrap>
  );
}

function DeleteFamilyModal({ close, upd, family }) {
  function confirm() {
    upd(d => { d.families = d.families.filter(f => f.id !== family.id); });
    close();
  }
  return (
    <ModalWrap title="Delete Family" close={close}>
      <p style={{ color: C.text, marginBottom: 16 }}>Delete <strong>{family.name}</strong> family and all its members? This cannot be undone.</p>
      <button style={{ ...S.btn("danger"), border: "1px solid rgba(200,60,60,0.4)" }} onClick={confirm}>Yes, Delete</button>
      <button style={S.btn("secondary")} onClick={close}>Cancel</button>
    </ModalWrap>
  );
}

function AddMemberModal({ close, upd, familyId }) {
  const [name, setName] = useState("");
  const [relation, setRelation] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  function submit() {
    if (!name) return;
    upd(d => { const i = d.families.findIndex(f => f.id === familyId); if (i > -1) { if (!d.families[i].members) d.families[i].members = []; d.families[i].members.push({ id: genId(), name, relation, dob, phone }); } });
    close();
  }
  return (
    <ModalWrap title="Add Member" close={close}>
      <label style={S.label}>Full Name *</label>
      <input style={S.input} placeholder="Member name" value={name} onChange={e => setName(e.target.value)} />
      <label style={S.label}>Relation</label>
      <input style={S.input} placeholder="e.g. Head, Spouse, Son, Daughter" value={relation} onChange={e => setRelation(e.target.value)} />
      <label style={S.label}>Date of Birth</label>
      <input style={S.input} type="date" value={dob} onChange={e => setDob(e.target.value)} />
      <label style={S.label}>Phone</label>
      <input style={S.input} placeholder="Contact number" value={phone} onChange={e => setPhone(e.target.value)} />
      <button style={S.btn()} onClick={submit}>Add Member</button>
    </ModalWrap>
  );
}

function EditMemberModal({ close, upd, familyId, member }) {
  const [name, setName] = useState(member.name);
  const [relation, setRelation] = useState(member.relation || "");
  const [dob, setDob] = useState(member.dob || "");
  const [phone, setPhone] = useState(member.phone || "");
  function submit() {
    upd(d => { const fi = d.families.findIndex(f => f.id === familyId); if (fi > -1) { const mi = d.families[fi].members.findIndex(m => m.id === member.id); if (mi > -1) d.families[fi].members[mi] = { ...d.families[fi].members[mi], name, relation, dob, phone }; } });
    close();
  }
  return (
    <ModalWrap title="Edit Member" close={close}>
      <label style={S.label}>Full Name</label>
      <input style={S.input} value={name} onChange={e => setName(e.target.value)} />
      <label style={S.label}>Relation</label>
      <input style={S.input} value={relation} onChange={e => setRelation(e.target.value)} />
      <label style={S.label}>Date of Birth</label>
      <input style={S.input} type="date" value={dob} onChange={e => setDob(e.target.value)} />
      <label style={S.label}>Phone</label>
      <input style={S.input} value={phone} onChange={e => setPhone(e.target.value)} />
      <button style={S.btn()} onClick={submit}>Save Changes</button>
    </ModalWrap>
  );
}

function AddTransactionModal({ close, upd }) {
  const [type, setType] = useState("income");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(TRANSACTION_CATS.income[0]);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const cats = TRANSACTION_CATS[type];
  function submit() {
    if (!amount || !date) return;
    upd(d => { if (!d.transactions) d.transactions = []; d.transactions.push({ id: genId(), type, amount: Number(amount), category, note, date }); });
    close();
  }
  return (
    <ModalWrap title="Add Transaction" close={close}>
      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        {["income", "expense"].map(t => (
          <button key={t} style={{ ...S.navBtn(type === t), flex: 1, justifyContent: "center" }}
            onClick={() => { setType(t); setCategory(TRANSACTION_CATS[t][0]); }}>
            {t === "income" ? "✅ Income" : "❌ Expense"}
          </button>
        ))}
      </div>
      <label style={S.label}>Amount (₹) *</label>
      <input style={S.input} type="number" placeholder="0" value={amount} onChange={e => setAmount(e.target.value)} />
      <label style={S.label}>Category</label>
      <select style={{ ...S.input }} value={category} onChange={e => setCategory(e.target.value)}>
        {cats.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <label style={S.label}>Date</label>
      <input style={S.input} type="date" value={date} onChange={e => setDate(e.target.value)} />
      <label style={S.label}>Note (optional)</label>
      <input style={S.input} placeholder="Additional details..." value={note} onChange={e => setNote(e.target.value)} />
      <button style={S.btn()} onClick={submit}>Add Transaction</button>
    </ModalWrap>
  );
}

function AddEventModal({ close, upd, date }) {
  const [type, setType] = useState("holy_qurbana");
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");
  const [brief, setBrief] = useState("");
  function submit() {
    if (!title) return;
    upd(d => { if (!d.events) d.events = []; d.events.push({ id: genId(), date, type, title, time, venue, brief }); });
    close();
  }
  return (
    <ModalWrap title={`Add Event — ${formatDate(date)}`} close={close}>
      <label style={S.label}>Type</label>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
        {EVENT_TYPES.map(et => (
          <button key={et.key} style={{ ...S.navBtn(type === et.key), fontSize: 11, padding: "5px 10px" }} onClick={() => setType(et.key)}>
            {et.icon} {et.label}
          </button>
        ))}
      </div>
      <label style={S.label}>Title *</label>
      <input style={S.input} placeholder="Event title" value={title} onChange={e => setTitle(e.target.value)} />
      <label style={S.label}>Time</label>
      <input style={S.input} type="time" value={time} onChange={e => setTime(e.target.value)} />
      <label style={S.label}>Venue</label>
      <input style={S.input} placeholder="Location" value={venue} onChange={e => setVenue(e.target.value)} />
      <label style={S.label}>Details</label>
      <textarea style={{ ...S.input, height: 70, resize: "vertical" }} placeholder="Brief description..." value={brief} onChange={e => setBrief(e.target.value)} />
      <button style={S.btn()} onClick={submit}>Add Event</button>
    </ModalWrap>
  );
}

function AddMeetingModal({ close, upd }) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [venue, setVenue] = useState("");
  const [brief, setBrief] = useState("");
  const [dec, setDec] = useState("");
  const [decisions, setDecisions] = useState([]);
  function addDec() { if (dec) { setDecisions(d => [...d, dec]); setDec(""); } }
  function submit() {
    if (!title) return;
    upd(d => { if (!d.meetings) d.meetings = []; d.meetings.push({ id: genId(), title, date, venue, brief, decisions }); });
    close();
  }
  return (
    <ModalWrap title="Add Meeting" close={close}>
      <label style={S.label}>Title *</label>
      <input style={S.input} placeholder="e.g. Monthly Committee Meeting" value={title} onChange={e => setTitle(e.target.value)} />
      <label style={S.label}>Date</label>
      <input style={S.input} type="date" value={date} onChange={e => setDate(e.target.value)} />
      <label style={S.label}>Venue</label>
      <input style={S.input} placeholder="Meeting location" value={venue} onChange={e => setVenue(e.target.value)} />
      <label style={S.label}>Brief</label>
      <textarea style={{ ...S.input, height: 70, resize: "vertical" }} placeholder="Meeting summary..." value={brief} onChange={e => setBrief(e.target.value)} />
      <label style={S.label}>Decisions</label>
      <div style={S.row}>
        <input style={{ ...S.input, flex: 1, marginBottom: 0 }} placeholder="Add decision..." value={dec}
          onChange={e => setDec(e.target.value)} onKeyDown={e => e.key === "Enter" && addDec()} />
        <button style={S.smallBtn()} onClick={addDec}>{Icon.plus}</button>
      </div>
      <div style={{ marginTop: 8, marginBottom: 10 }}>
        {decisions.map((d, i) => (
          <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4, padding: "4px 0" }}>
            <span style={{ color: C.purple }}>•</span>
            <span style={{ fontSize: 12, color: C.text, flex: 1 }}>{d}</span>
            <button style={S.smallBtn("red")} onClick={() => setDecisions(ds => ds.filter((_,j) => j !== i))}>{Icon.x}</button>
          </div>
        ))}
      </div>
      <button style={S.btn()} onClick={submit}>Save Meeting</button>
    </ModalWrap>
  );
}

function EditMeetingModal({ close, upd, meeting }) {
  const [title, setTitle] = useState(meeting.title);
  const [date, setDate] = useState(meeting.date);
  const [venue, setVenue] = useState(meeting.venue || "");
  const [brief, setBrief] = useState(meeting.brief || "");
  const [decisions, setDecisions] = useState(meeting.decisions || []);
  const [dec, setDec] = useState("");
  function addDec() { if (dec) { setDecisions(d => [...d, dec]); setDec(""); } }
  function submit() {
    upd(d => { const i = d.meetings.findIndex(m => m.id === meeting.id); if (i > -1) d.meetings[i] = { ...d.meetings[i], title, date, venue, brief, decisions }; });
    close();
  }
  return (
    <ModalWrap title="Edit Meeting" close={close}>
      <label style={S.label}>Title</label>
      <input style={S.input} value={title} onChange={e => setTitle(e.target.value)} />
      <label style={S.label}>Date</label>
      <input style={S.input} type="date" value={date} onChange={e => setDate(e.target.value)} />
      <label style={S.label}>Venue</label>
      <input style={S.input} value={venue} onChange={e => setVenue(e.target.value)} />
      <label style={S.label}>Brief</label>
      <textarea style={{ ...S.input, height: 70, resize: "vertical" }} value={brief} onChange={e => setBrief(e.target.value)} />
      <label style={S.label}>Decisions</label>
      <div style={S.row}>
        <input style={{ ...S.input, flex: 1, marginBottom: 0 }} placeholder="Add decision..." value={dec}
          onChange={e => setDec(e.target.value)} onKeyDown={e => e.key === "Enter" && addDec()} />
        <button style={S.smallBtn()} onClick={addDec}>{Icon.plus}</button>
      </div>
      <div style={{ marginTop: 8, marginBottom: 10 }}>
        {decisions.map((d, i) => (
          <div key={i} style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}>
            <span style={{ color: C.purple }}>•</span>
            <span style={{ fontSize: 12, color: C.text, flex: 1 }}>{d}</span>
            <button style={S.smallBtn("red")} onClick={() => setDecisions(ds => ds.filter((_,j) => j !== i))}>{Icon.x}</button>
          </div>
        ))}
      </div>
      <button style={S.btn()} onClick={submit}>Save Changes</button>
    </ModalWrap>
  );
}

function ChangePinModal({ close, upd, data }) {
  const [current, setCurrent] = useState("");
  const [newPin, setNewPin] = useState("");
  const [err, setErr] = useState("");
  function submit() {
    if (current !== (data.adminPin || ADMIN_PIN)) { setErr("Current PIN is wrong!"); return; }
    if (newPin.length < 4) { setErr("Min 4 characters!"); return; }
    upd(d => { d.adminPin = newPin; });
    close();
  }
  return (
    <ModalWrap title="Change Admin PIN" close={close}>
      <label style={S.label}>Current PIN</label>
      <input style={S.input} type="password" value={current} onChange={e => setCurrent(e.target.value)} />
      <label style={S.label}>New PIN</label>
      <input style={S.input} type="password" value={newPin} onChange={e => setNewPin(e.target.value)} />
      {err && <div style={S.err}>{err}</div>}
      <button style={S.btn()} onClick={submit}>Update PIN</button>
    </ModalWrap>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));

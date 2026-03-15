import { useState, useEffect } from "react";
import { supabase } from "./supabase";

const CATEGORIES = [
  { id: "best_picture", name: "Best Picture", nominees: ["Bugonia","F1","Frankenstein","Hamnet","Marty Supreme","One Battle After Another","The Secret Agent","Sentimental Value","Sinners","Train Dreams"] },
  { id: "best_actress", name: "Best Actress", nominees: ["Jessie Buckley, \"Hamnet\"","Rose Byrne, \"If I Had Legs I'd Kick You\"","Renate Reinsve, \"Sentimental Value\"","Emma Stone, \"Bugonia\"","Kate Hudson, \"Song Sung Blue\""] },
  { id: "best_actor", name: "Best Actor", nominees: ["Timothée Chalamet, \"Marty Supreme\"","Leonardo DiCaprio, \"One Battle After Another\"","Ethan Hawke, \"Blue Moon\"","Michael B. Jordan, \"Sinners\"","Wagner Moura, \"The Secret Agent\""] },
  { id: "supporting_actress", name: "Best Supporting Actress", nominees: ["Elle Fanning, \"Sentimental Value\"","Inga Ibsdotter Lilleaas, \"Sentimental Value\"","Amy Madigan, \"Weapons\"","Wunmi Mosaku, \"Sinners\"","Teyana Taylor, \"One Battle After Another\""] },
  { id: "supporting_actor", name: "Best Supporting Actor", nominees: ["Jacob Elordi, \"Frankenstein\"","Sean Penn, \"One Battle After Another\"","Stellan Skarsgård, \"Sentimental Value\"","Benicio del Toro, \"One Battle After Another\"","Delroy Lindo, \"Sinners\""] },
  { id: "director", name: "Best Director", nominees: ["Paul Thomas Anderson, \"One Battle After Another\"","Ryan Coogler, \"Sinners\"","Chloé Zhao, \"Hamnet\"","Josh Safdie, \"Marty Supreme\"","Joachim Trier, \"Sentimental Value\""] },
  { id: "original_song", name: "Best Original Song", nominees: ["\"Golden\" from Kpop Demon Hunters","\"Train Dreams\" from Train Dreams","\"Dear Me\" from Diane Warren: Relentless","\"I Lied To You\" from Sinners","\"Sweet Dreams Of Joy\" from Viva Verdi!"] },
  { id: "original_score", name: "Best Original Score", nominees: ["Bugonia — Jerskin Fendrix","Frankenstein — Alexandre Desplat","Hamnet — Max Richter","One Battle After Another — Jonny Greenwood","Sinners — Ludwig Göransson"] },
  { id: "animated_film", name: "Best Animated Film", nominees: ["Arco","Elio","KPop Demon Hunters","Little Amélie or the Character of Rain","Zootopia 2"] },
  { id: "international_film", name: "Best International Film", nominees: ["The Secret Agent (Brazil)","It Was Just an Accident (France)","Sentimental Value (Norway)","Sirât (Spain)","The Voice of Hind Rajab (Tunisia)"] },
  { id: "documentary", name: "Best Documentary Feature", nominees: ["The Perfect Neighbor","The Alabama Solution","Come See Me in the Good Light","Cutting Through Rocks","Mr. Nobody Against Putin"] },
  { id: "casting", name: "Best Casting", nominees: ["Hamnet","Marty Supreme","One Battle After Another","The Secret Agent","Sinners"] },
  { id: "sound", name: "Best Sound", nominees: ["F1","Frankenstein","One Battle After Another","Sinners","Sirāt"] },
  { id: "cinematography", name: "Best Cinematography", nominees: ["Frankenstein","Marty Supreme","One Battle After Another","Sinners","Train Dreams"] },
  { id: "original_screenplay", name: "Best Original Screenplay", nominees: ["Blue Moon — Robert Kaplow","It Was Just an Accident — Jafar Panahi et al.","Marty Supreme — Bronstein & Safdie","Sentimental Value — Vogt & Trier","Sinners — Ryan Coogler"] },
  { id: "adapted_screenplay", name: "Best Adapted Screenplay", nominees: ["Bugonia — Will Tracy","Frankenstein — Guillermo del Toro","Hamnet — Zhao & O'Farrell","One Battle After Another — Paul Thomas Anderson","Train Dreams — Bailey & Kwedar"] },
  { id: "live_action_short", name: "Best Live Action Short Film", nominees: ["Butcher's Stain","A Friend of Dorothy","Jane Austen's Period Drama","The Singers","Two People Exchanging Saliva"] },
  { id: "animated_short", name: "Best Animated Short Film", nominees: ["Butterfly","Forevergreen","The Girl Who Cried Pearls","Retirement Plan","The Three Sisters"] },
  { id: "documentary_short", name: "Best Documentary Short Film", nominees: ["All the Empty Rooms","Armed Only with a Camera","Children No More: Were and Are Gone","The Devil Is Busy","Perfectly a Strangeness"] },
  { id: "visual_effects", name: "Best Visual Effects", nominees: ["Avatar: Fire and Ash","F1","Jurassic World Rebirth","The Lost Bus","Sinners"] },
  { id: "production_design", name: "Best Production Design", nominees: ["Frankenstein","Hamnet","Marty Supreme","One Battle After Another","Sinners"] },
  { id: "film_editing", name: "Best Film Editing", nominees: ["F1","Marty Supreme","One Battle After Another","Sentimental Value","Sinners"] },
  { id: "makeup", name: "Best Makeup and Hairstyling", nominees: ["Frankenstein","Kokuho","Sinners","The Smashing Machine","The Ugly Stepsister"] },
  { id: "costume_design", name: "Best Costume Design", nominees: ["Avatar: Fire and Ash","Frankenstein","Hamnet","Marty Supreme","Sinners"] }
];

const ADMIN_CODE = "abogin33";
const APP_CODE = "oscars2026";

function scoreSubmission(picks, winners) {
  return Object.entries(winners).filter(([cat, winner]) => picks[cat] === winner).length;
}

export default function App() {
  const [view, setView] = useState("ballot");
  const [picks, setPicks] = useState({});
  const [name, setName] = useState("");
  const [activeSection, setActiveSection] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [winners, setWinners] = useState({});
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [adminCode, setAdminCode] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [appCode, setAppCode] = useState("");
  const [appUnlocked, setAppUnlocked] = useState(false);

  const totalPicked = Object.keys(picks).length;
  const totalCategories = CATEGORIES.length;
  const progress = Math.round((totalPicked / totalCategories) * 100);

  const loadShared = async () => {
    const { data: subs } = await supabase.from("submissions").select("*").order("submitted_at", { ascending: false });
    if (subs) setSubmissions(subs);
    const { data: win } = await supabase.from("winners").select("data").eq("id", 1).single();
    if (win) setWinners(win.data || {});
  };

  useEffect(() => { if (appUnlocked) loadShared(); }, [appUnlocked]);

  const pick = (categoryId, nominee) => setPicks(p => ({ ...p, [categoryId]: nominee }));

  const handleSubmit = async () => {
    if (!name.trim()) { alert("Enter your name to submit."); return; }
    if (totalPicked < totalCategories) {
      const missing = CATEGORIES.filter(c => !picks[c.id]).map(c => c.name).join("\n");
      if (!window.confirm(`You have ${totalCategories - totalPicked} unpicked categories:\n\n${missing}\n\nSubmit anyway?`)) return;
    }
    setLoadingSubmit(true);
    const { error } = await supabase.from("submissions").upsert(
      { name: name.trim(), picks, submitted_at: new Date().toISOString() },
      { onConflict: "name" }
    );
    if (error) { alert("Error saving — please try again."); setLoadingSubmit(false); return; }
    await loadShared();
    setSubmitted(true);
    setLoadingSubmit(false);
  };

  const saveWinners = async (newWinners) => {
    const { error } = await supabase.from("winners").update({ data: newWinners }).eq("id", 1);
    if (error) { alert("Error saving winners."); return; }
    setWinners(newWinners);
  };

  const leaderboard = submissions
    .map(s => ({ ...s, score: scoreSubmission(s.picks, winners), total: Object.keys(s.picks).length }))
    .sort((a, b) => b.score - a.score || b.total - a.total);

  const winnerCount = Object.keys(winners).length;

  const CSS = `
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Sans:wght@300;400;500&display=swap');
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #0d0b08; }
    ::-webkit-scrollbar { width: 5px; }
    ::-webkit-scrollbar-track { background: #0a0a0a; }
    ::-webkit-scrollbar-thumb { background: #c9a84c; border-radius: 3px; }
    .nominee-btn {
      background: transparent; border: 1px solid rgba(201,168,76,0.2);
      color: #d4c5a0; padding: 10px 14px; border-radius: 4px; cursor: pointer;
      text-align: left; font-family: 'DM Sans', sans-serif; font-size: 13px;
      transition: all 0.18s ease; line-height: 1.4; width: 100%;
    }
    .nominee-btn:hover { background: rgba(201,168,76,0.08); border-color: rgba(201,168,76,0.5); color: #f0e6c8; }
    .nominee-btn.selected { background: rgba(201,168,76,0.15); border-color: #c9a84c; color: #f5e9c0; font-weight: 500; }
    .cat-tab {
      background: transparent; border: none; cursor: pointer; padding: 7px 12px;
      font-family: 'DM Sans', sans-serif; font-size: 11.5px; color: #6a5e4e;
      border-radius: 3px; transition: all 0.15s; text-align: left; width: 100%;
      display: flex; align-items: center; gap: 8px;
    }
    .cat-tab:hover { color: #c9a84c; background: rgba(201,168,76,0.05); }
    .cat-tab.active { color: #c9a84c; background: rgba(201,168,76,0.1); font-weight: 500; }
    .cat-tab.done { color: #4a6a4a; }
    .cat-tab.done.active { color: #7ab87a; background: rgba(122,184,122,0.08); }
    .nav-btn {
      background: transparent; border: none; cursor: pointer; padding: 8px 14px;
      font-family: 'DM Sans', sans-serif; font-size: 12px; color: #6a5e4e;
      border-radius: 3px; transition: color 0.15s;
    }
    .nav-btn:hover { color: #c9a84c; }
    .gold-btn {
      background: linear-gradient(135deg, #c9a84c, #a87d2e); border: none;
      color: #0a0a0a; padding: 12px 28px; font-family: 'DM Sans', sans-serif;
      font-size: 13px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase;
      border-radius: 4px; cursor: pointer; transition: opacity 0.2s;
    }
    .gold-btn:hover { opacity: 0.88; }
    .gold-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .ghost-btn {
      background: transparent; border: 1px solid rgba(201,168,76,0.25); color: #c9a84c;
      padding: 9px 20px; font-family: 'DM Sans', sans-serif; font-size: 12px;
      border-radius: 4px; cursor: pointer; transition: all 0.15s;
    }
    .ghost-btn:hover { border-color: #c9a84c; background: rgba(201,168,76,0.06); }
    .name-input {
      background: rgba(255,255,255,0.04); border: 1px solid rgba(201,168,76,0.3);
      border-radius: 4px; padding: 10px 14px; color: #f0e6c8;
      font-family: 'DM Sans', sans-serif; font-size: 13px; outline: none;
      transition: border-color 0.2s;
    }
    .name-input:focus { border-color: #c9a84c; }
    .name-input::placeholder { color: #4a4030; }
    .winner-select {
      background: #111009; border: 1px solid rgba(201,168,76,0.25);
      color: #d4c5a0; padding: 6px 10px; border-radius: 3px;
      font-family: 'DM Sans', sans-serif; font-size: 12px; outline: none; width: 100%;
    }
    .hamburger {
      background: transparent; border: none; cursor: pointer; padding: 8px;
      display: flex; flex-direction: column; gap: 5px; align-items: flex-end;
    }
    .hamburger span {
      display: block; height: 1.5px; background: #c9a84c; border-radius: 1px;
      transition: all 0.2s ease;
    }
    .hamburger span:nth-child(1) { width: 22px; }
    .hamburger span:nth-child(2) { width: 16px; }
    .hamburger span:nth-child(3) { width: 22px; }
    .hamburger.open span:nth-child(1) { width: 20px; transform: translateY(6.5px) rotate(45deg); }
    .hamburger.open span:nth-child(2) { opacity: 0; width: 0; }
    .hamburger.open span:nth-child(3) { width: 20px; transform: translateY(-6.5px) rotate(-45deg); }
    .dropdown-menu {
      position: absolute; top: 100%; right: 0; min-width: 180px;
      background: #111009; border: 1px solid rgba(201,168,76,0.2);
      border-radius: 4px; overflow: hidden;
      box-shadow: 0 8px 32px rgba(0,0,0,0.6);
      animation: fadeDown 0.15s ease;
      z-index: 200;
    }
    @keyframes fadeDown {
      from { opacity: 0; transform: translateY(-6px); }
      to { opacity: 1; transform: translateY(0); }
    }
    .dropdown-item {
      display: block; width: 100%; background: transparent; border: none;
      cursor: pointer; padding: 12px 18px; text-align: left;
      font-family: 'DM Sans', sans-serif; font-size: 12px; letter-spacing: 1px;
      text-transform: uppercase; color: #6a5e4e; transition: all 0.12s;
      border-bottom: 1px solid rgba(201,168,76,0.06);
    }
    .dropdown-item:last-child { border-bottom: none; }
    .dropdown-item:hover { background: rgba(201,168,76,0.07); color: #c9a84c; }
    .dropdown-item.active { color: #c9a84c; background: rgba(201,168,76,0.05); }
  `;

  const navigate = (v) => { setView(v); setMenuOpen(false); if (v === "leaderboard") loadShared(); };

  const Header = ({ activeTab }) => (
    <div style={S.header}>
      <div style={S.headerInner}>
        <div style={S.headerLeft}>
          <span style={S.year}>2026</span>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: "#f0e6c8", fontWeight: 700 }}>Academy Awards</h1>
            <p style={{ fontSize: 10, color: "#5a5040", letterSpacing: 2, textTransform: "uppercase", marginTop: 2 }}>Pool Ballot</p>
          </div>
        </div>
        <div style={{ position: "relative" }}>
          <button className={`hamburger${menuOpen ? " open" : ""}`} onClick={() => setMenuOpen(o => !o)}>
            <span /><span /><span />
          </button>
          {menuOpen && (
            <div className="dropdown-menu">
              <button className={`dropdown-item${activeTab === "ballot" ? " active" : ""}`} onClick={() => navigate("ballot")}>My Ballot</button>
              <button className={`dropdown-item${activeTab === "leaderboard" ? " active" : ""}`} onClick={() => navigate("leaderboard")}>
                Leaderboard {submissions.length > 0 ? `(${submissions.length})` : ""}
              </button>
              <button className={`dropdown-item${activeTab === "admin" ? " active" : ""}`} onClick={() => navigate("admin")}>Admin</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // ── App Gate ───────────────────────────────────────────────────────────────
  if (!appUnlocked) return (
    <div style={S.page}>
      <style>{CSS}</style>
      <div style={{ maxWidth: 420, margin: "0 auto", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0 24px" }}>
        <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 52, fontWeight: 900, color: "#c9a84c", lineHeight: 1, marginBottom: 8 }}>2026</span>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 24, color: "#f0e6c8", marginBottom: 4, textAlign: "center" }}>Academy Awards Pool</h1>
        <p style={{ fontSize: 11, color: "#5a5040", letterSpacing: 2, textTransform: "uppercase", marginBottom: 40 }}>Enter password to continue</p>
        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 10 }}>
          <input className="name-input" type="password" placeholder="Password" value={appCode}
            onChange={e => setAppCode(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") { if (appCode === APP_CODE) setAppUnlocked(true); else alert("Wrong password."); } }}
            style={{ width: "100%", textAlign: "center", letterSpacing: 3 }}
          />
          <button className="gold-btn" style={{ width: "100%" }}
            onClick={() => { if (appCode === APP_CODE) setAppUnlocked(true); else alert("Wrong password."); }}>
            Enter
          </button>
        </div>
      </div>
    </div>
  );

  // ── Submitted ──────────────────────────────────────────────────────────────
  if (submitted) return (
    <div style={S.page}>
      <style>{CSS}</style>
      <Header activeTab="ballot" />
      <div style={{ maxWidth: 520, margin: "80px auto", padding: "48px 40px", background: "rgba(201,168,76,0.04)", border: "1px solid rgba(201,168,76,0.18)", borderRadius: 8, textAlign: "center" }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>🏆</div>
        <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 32, color: "#f0e6c8", marginBottom: 8 }}>Ballot locked in.</h2>
        <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 18, color: "#c9a84c", marginBottom: 4 }}>{name}</p>
        <p style={{ fontSize: 12, color: "#5a5040", marginBottom: 28 }}>{totalPicked} of {totalCategories} categories picked</p>
        <div style={{ background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.35)", borderRadius: 6, padding: "20px 24px", marginBottom: 28 }}>
          <p style={{ fontSize: 11, color: "#c9a84c", letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>One last thing</p>
          <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, color: "#f0e6c8", marginBottom: 6 }}>
            Venmo <span style={{ color: "#c9a84c" }}>@Andrew-Bogin</span> $25
          </p>
          <p style={{ fontSize: 12, color: "#7a6e5a", lineHeight: 1.6 }}>
            Your picks don't count until the pool gods are paid.<br />No Venmo, no glory.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="gold-btn" onClick={() => { setView("leaderboard"); loadShared(); }}>View Leaderboard</button>
          <button className="ghost-btn" onClick={() => { setSubmitted(false); setView("ballot"); }}>Edit My Picks</button>
        </div>
      </div>
    </div>
  );

  // ── Leaderboard ────────────────────────────────────────────────────────────
  if (view === "leaderboard") return (
    <div style={S.page}>
      <style>{CSS}</style>
      <Header activeTab="leaderboard" />
      <div style={{ maxWidth: 680, margin: "40px auto", padding: "0 24px" }}>
        {winnerCount > 0 && (
          <p style={{ fontSize: 12, color: "#7a6e5a", marginBottom: 20, textAlign: "center" }}>
            Scoring live — <span style={{ color: "#c9a84c" }}>{winnerCount}</span> of {totalCategories} winners announced
          </p>
        )}
        {winnerCount === 0 && leaderboard.length > 0 && (
          <p style={{ fontSize: 12, color: "#5a5040", marginBottom: 20, textAlign: "center" }}>Scores appear once winners are entered via Admin</p>
        )}
        {leaderboard.length === 0 ? (
          <p style={{ color: "#3a3020", textAlign: "center", padding: "60px 0", fontSize: 14 }}>No submissions yet.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            {leaderboard.map((s, i) => (
              <div key={s.name} style={{
                display: "flex", alignItems: "center", gap: 16, padding: "14px 20px",
                background: i === 0 ? "rgba(201,168,76,0.07)" : "rgba(255,255,255,0.015)",
                border: `1px solid ${i === 0 ? "rgba(201,168,76,0.25)" : "rgba(255,255,255,0.04)"}`,
                borderRadius: 4
              }}>
                <span style={{ fontFamily: "'Playfair Display',serif", fontSize: 20, color: i === 0 ? "#c9a84c" : i === 1 ? "#909090" : i === 2 ? "#a0704a" : "#2a2018", minWidth: 26 }}>
                  {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`}
                </span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, color: "#f0e6c8", fontWeight: 500 }}>{s.name}</p>
                  <p style={{ fontSize: 11, color: "#4a4030", marginTop: 2 }}>{s.total} picks</p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <p style={{ fontFamily: "'Playfair Display',serif", fontSize: 28, color: winnerCount > 0 ? "#c9a84c" : "#2a2018" }}>
                    {winnerCount > 0 ? s.score : "—"}
                  </p>
                  {winnerCount > 0 && <p style={{ fontSize: 10, color: "#4a4030" }}>/{winnerCount} correct</p>}
                </div>
              </div>
            ))}
          </div>
        )}
        <div style={{ textAlign: "center", marginTop: 28 }}>
          <button className="ghost-btn" onClick={loadShared}>Refresh</button>
        </div>
      </div>
    </div>
  );

  // ── Admin ──────────────────────────────────────────────────────────────────
  if (view === "admin") return (
    <div style={S.page}>
      <style>{CSS}</style>
      <Header activeTab="admin" />
      <div style={{ maxWidth: 660, margin: "40px auto", padding: "0 24px" }}>
        {!adminUnlocked ? (
          <div style={{ textAlign: "center", paddingTop: 60 }}>
            <p style={{ fontSize: 13, color: "#5a5040", marginBottom: 16 }}>Enter admin code to log winners</p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <input className="name-input" type="password" placeholder="Admin code" value={adminCode}
                onChange={e => setAdminCode(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { if (adminCode === ADMIN_CODE) setAdminUnlocked(true); else alert("Wrong code."); } }}
                style={{ width: 180 }}
              />
              <button className="gold-btn" onClick={() => { if (adminCode === ADMIN_CODE) setAdminUnlocked(true); else alert("Wrong code."); }}>
                Unlock
              </button>
            </div>
          </div>
        ) : (
          <div>
            <p style={{ fontSize: 12, color: "#6a5e4e", marginBottom: 24 }}>
              Select the winner for each category. Leaderboard scores update live.{" "}
              <span style={{ color: "#c9a84c" }}>{winnerCount}/{totalCategories} entered.</span>
            </p>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {CATEGORIES.map(cat => (
                <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                  <p style={{ fontSize: 11.5, color: winners[cat.id] ? "#7ab87a" : "#6a5e4e", width: 190, flexShrink: 0 }}>{cat.name}</p>
                  <select className="winner-select" value={winners[cat.id] || ""}
                    onChange={e => {
                      const updated = { ...winners };
                      if (e.target.value) updated[cat.id] = e.target.value;
                      else delete updated[cat.id];
                      saveWinners(updated);
                    }}>
                    <option value="">— Not announced —</option>
                    {cat.nominees.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ── Ballot ─────────────────────────────────────────────────────────────────
  return (
    <div style={S.page}>
      <style>{CSS}</style>
      <div style={S.header}>
        <div style={S.headerInner}>
          <div style={S.headerLeft}>
            <span style={S.year}>2026</span>
            <div>
              <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: 17, color: "#f0e6c8", fontWeight: 700 }}>Academy Awards</h1>
              <p style={{ fontSize: 10, color: "#5a5040", letterSpacing: 2, textTransform: "uppercase", marginTop: 2 }}>Pool Ballot</p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 90, height: 2, background: "rgba(201,168,76,0.15)", borderRadius: 1, overflow: "hidden" }}>
                <div style={{ width: `${progress}%`, height: "100%", background: "linear-gradient(90deg,#c9a84c,#e8c97a)", transition: "width 0.4s" }} />
              </div>
              <span style={{ fontSize: 11, color: "#c9a84c" }}>{totalPicked}/{totalCategories}</span>
            </div>
            <div style={{ position: "relative" }}>
              <button className={`hamburger${menuOpen ? " open" : ""}`} onClick={() => setMenuOpen(o => !o)}>
                <span /><span /><span />
              </button>
              {menuOpen && (
                <div className="dropdown-menu">
                  <button className="dropdown-item active" onClick={() => navigate("ballot")}>My Ballot</button>
                  <button className="dropdown-item" onClick={() => navigate("leaderboard")}>
                    Leaderboard {submissions.length > 0 ? `(${submissions.length})` : ""}
                  </button>
                  <button className="dropdown-item" onClick={() => navigate("admin")}>Admin</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div style={S.layout}>
        <div style={S.sidebar}>
          <p style={{ fontSize: 10, color: "#3a3020", letterSpacing: 2, textTransform: "uppercase", padding: "0 12px 12px" }}>Categories</p>
          {CATEGORIES.map((cat, i) => (
            <button key={cat.id}
              className={`cat-tab${activeSection === i ? " active" : ""}${picks[cat.id] ? " done" : ""}`}
              onClick={() => setActiveSection(i)}>
              <span style={{ fontSize: 9 }}>{picks[cat.id] ? "✓" : "○"}</span>
              {cat.name}
            </button>
          ))}
        </div>

        <div style={S.main}>
          <div style={{ maxWidth: 580, marginBottom: 12, background: "rgba(201,168,76,0.07)", border: "1px solid rgba(201,168,76,0.25)", borderRadius: 5, padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
            <p style={{ fontSize: 13, color: "#d4c5a0", lineHeight: 1.5 }}>
              <span style={{ fontFamily: "'Playfair Display',serif", color: "#c9a84c", fontSize: 15 }}>$25 entry.</span>
              {" "}Venmo <span style={{ color: "#f0e6c8", fontWeight: 500 }}>@Andrew-Bogin</span> or your picks don't count.
            </p>
            <a href="https://venmo.com/Andrew-Bogin" target="_blank" rel="noopener noreferrer"
              style={{ background: "linear-gradient(135deg,#c9a84c,#a87d2e)", color: "#0a0a0a", padding: "8px 16px", borderRadius: 3, fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", textDecoration: "none", whiteSpace: "nowrap", flexShrink: 0 }}>
              Pay Now
            </a>
          </div>

          <div style={{ maxWidth: 580, marginBottom: 32, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 5, padding: "14px 18px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 18 }}>📋</span>
            <p style={{ fontSize: 12, color: "#7a6e5a", lineHeight: 1.7 }}>
              <span style={{ color: "#d4c5a0", fontWeight: 500 }}>How to win:</span> Pick the winner in each of the {CATEGORIES.length} categories. Every correct pick = 1 point. Most points at the end of the night takes the pot.
            </p>
          </div>

          {CATEGORIES.map((cat, i) => (
            <div key={cat.id} style={{ ...S.catBlock, display: activeSection === i ? "block" : "none" }}>
              <div style={{ marginBottom: 28 }}>
                <p style={{ fontSize: 10, color: "#3a3020", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8 }}>
                  {String(i + 1).padStart(2, "0")} / {totalCategories}
                </p>
                <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 30, color: "#f0e6c8", lineHeight: 1.1, marginBottom: 6 }}>{cat.name}</h2>
                {picks[cat.id] && <p style={{ fontSize: 10, color: "#7ab87a", letterSpacing: 1, textTransform: "uppercase" }}>✓ Picked</p>}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 36 }}>
                {cat.nominees.map(n => (
                  <button key={n} className={`nominee-btn${picks[cat.id] === n ? " selected" : ""}`} onClick={() => pick(cat.id, n)}>
                    {picks[cat.id] === n && <span style={{ color: "#c9a84c", marginRight: 8, fontSize: 10 }}>◆</span>}
                    {n}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", paddingTop: 16, borderTop: "1px solid rgba(201,168,76,0.08)" }}>
                {i > 0 && <button className="nav-btn" onClick={() => setActiveSection(i - 1)}>← Prev</button>}
                {i < CATEGORIES.length - 1 ? (
                  <button className="nav-btn" style={{ marginLeft: "auto", color: "#c9a84c" }} onClick={() => setActiveSection(i + 1)}>Next →</button>
                ) : (
                  <div style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
                    <input className="name-input" placeholder="Your name" value={name}
                      onChange={e => setName(e.target.value)} style={{ width: 170 }} />
                    <button className="gold-btn" disabled={loadingSubmit} onClick={handleSubmit}>
                      {loadingSubmit ? "Saving..." : "Submit"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const S = {
  page: { minHeight: "100vh", background: "#0d0b08", fontFamily: "'DM Sans',sans-serif", color: "#d4c5a0" },
  header: { borderBottom: "1px solid rgba(201,168,76,0.1)", padding: "14px 24px", background: "rgba(0,0,0,0.5)", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(12px)" },
  headerInner: { maxWidth: 1100, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 },
  headerLeft: { display: "flex", alignItems: "center", gap: 14 },
  year: { fontFamily: "'Playfair Display',serif", fontSize: 30, fontWeight: 900, color: "#c9a84c", lineHeight: 1 },
  layout: { maxWidth: 1100, margin: "0 auto", display: "flex", minHeight: "calc(100vh - 61px)" },
  sidebar: { width: 205, borderRight: "1px solid rgba(201,168,76,0.07)", padding: "16px 8px", flexShrink: 0, overflowY: "auto", maxHeight: "calc(100vh - 61px)", position: "sticky", top: 61 },
  main: { flex: 1, padding: "36px 44px", overflowY: "auto" },
  catBlock: { maxWidth: 580 },
};

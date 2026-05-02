import { useState, useEffect, useCallback } from "react";

// ════════════════════════════════════════════════════════════
//  BT14 CIVIC ISSUE RESOLUTION PORTAL
//  Flowchart:
//  Citizen → React UI → Node API → MongoDB
//  Admin   → Admin Panel → Node API → MongoDB → Analytics Charts
// ════════════════════════════════════════════════════════════

const API_BASE = "https://bt14-backend-navo.onrender.com/api";


async function api(path, method="GET", body=null, token=null) {
  const hdrs = { "Content-Type":"application/json" };
  if(token) hdrs.Authorization = `Bearer ${token}`;
  const opts = { method, headers:hdrs };
  if(body) opts.body = JSON.stringify(body);
  const r = await fetch(`${API_BASE}${path}`, opts);
  const d = await r.json();
  if(!r.ok) throw new Error(d.error||d.message||"Something went wrong");
  return d;
}


const CATS = [
  { id:"roads",  label:"Roads & Potholes",    color:"#ef4444", bg:"rgba(239,68,68,0.12)"    },
  { id:"water",  label:"Water & Drainage",    color:"#3b82f6", bg:"rgba(59,130,246,0.12)"   },
  { id:"waste",  label:"Waste Management",    color:"#10b981", bg:"rgba(16,185,129,0.12)"   },
  { id:"street", label:"Street Lighting",     color:"#f59e0b", bg:"rgba(245,158,11,0.12)"   },
  { id:"parks",  label:"Parks & Green Spaces",color:"#06b6d4", bg:"rgba(6,182,212,0.12)"    },
  { id:"safety", label:"Public Safety",       color:"#8b5cf6", bg:"rgba(139,92,246,0.12)"   },
];

const TAGS = ["Fast resolution","Staff was helpful","Communication clear","Easy to submit","Follow-up received","Issue fully fixed","Professional service","Thorough work"];

// ─── CSS ────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}

:root {
  --bg:       #060810;
  --surface:  #0c0f1a;
  --card:     #111827;
  --card2:    #161d2e;
  --border:   rgba(255,255,255,0.07);
  --border2:  rgba(255,255,255,0.12);
  --text:     #e8eeff;
  --muted:    #5c6b8a;
  --muted2:   #8899bb;

  --blue:     #3b82f6;
  --blue-glow:rgba(59,130,246,0.25);
  --gold:     #f59e0b;
  --gold-glow:rgba(245,158,11,0.25);
  --green:    #10b981;
  --red:      #ef4444;
  --cyan:     #06b6d4;
  --purple:   #8b5cf6;

  --user-accent: #3b82f6;
  --admin-accent:#f59e0b;

  --radius:   14px;
  --f:        'Outfit', sans-serif;
  --fm:       'JetBrains Mono', monospace;
}

body { font-family:var(--f); background:var(--bg); color:var(--text); min-height:100vh; -webkit-font-smoothing:antialiased; }

/* ── LANDING ── */
.landing {
  min-height:100vh;
  display:flex; align-items:center; justify-content:center;
  background: radial-gradient(ellipse 80% 60% at 50% -10%, rgba(59,130,246,0.15) 0%, transparent 70%),
              radial-gradient(ellipse 60% 40% at 80% 80%, rgba(245,158,11,0.08) 0%, transparent 60%),
              var(--bg);
  padding:20px;
}
.landing-inner { text-align:center; max-width:580px; }
.landing-badge {
  display:inline-flex; align-items:center; gap:8px;
  font-family:var(--fm); font-size:11px; letter-spacing:0.1em;
  color:var(--muted2); border:1px solid var(--border2);
  padding:6px 16px; border-radius:30px; margin-bottom:28px;
  background:rgba(255,255,255,0.03);
}
.landing-badge span { width:7px; height:7px; border-radius:50%; background:var(--green); box-shadow:0 0 8px var(--green); display:inline-block; }
.landing h1 {
  font-size:clamp(32px,6vw,58px); font-weight:800; line-height:1.1;
  letter-spacing:-0.03em; margin-bottom:16px;
  background:linear-gradient(135deg, #fff 40%, #6b9fff);
  -webkit-background-clip:text; -webkit-text-fill-color:transparent;
}
.landing p { font-size:16px; color:var(--muted2); line-height:1.7; margin-bottom:40px; }

.portal-cards { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:32px; }
.portal-card {
  background:var(--card); border:1px solid var(--border);
  border-radius:20px; padding:28px 22px; cursor:pointer;
  transition:all 0.25s; text-align:left; position:relative; overflow:hidden;
}
.portal-card::before {
  content:''; position:absolute; top:0; left:0; right:0; height:2px;
  opacity:0; transition:opacity 0.25s;
}
.portal-card.user-card::before { background:linear-gradient(90deg,transparent,var(--blue),transparent); }
.portal-card.admin-card::before { background:linear-gradient(90deg,transparent,var(--gold),transparent); }
.portal-card:hover { transform:translateY(-4px); border-color:var(--border2); }
.portal-card:hover::before { opacity:1; }
.portal-card.user-card:hover { box-shadow:0 12px 40px rgba(59,130,246,0.15); }
.portal-card.admin-card:hover { box-shadow:0 12px 40px rgba(245,158,11,0.15); }

.card-icon-wrap {
  width:52px; height:52px; border-radius:14px;
  display:flex; align-items:center; justify-content:center;
  font-size:26px; margin-bottom:16px;
}
.user-card .card-icon-wrap { background:rgba(59,130,246,0.12); }
.admin-card .card-icon-wrap { background:rgba(245,158,11,0.12); }
.portal-card h3 { font-size:18px; font-weight:700; margin-bottom:8px; }
.user-card h3 { color:var(--blue); }
.admin-card h3 { color:var(--gold); }
.portal-card p { font-size:13px; color:var(--muted2); line-height:1.6; margin-bottom:14px; }
.card-features { display:flex; flex-direction:column; gap:5px; }
.cf { font-size:12px; color:var(--muted); display:flex; align-items:center; gap:6px; }
.cf::before { content:'→'; color:inherit; font-size:11px; }
.user-card .cf { color:#60a5fa; }
.admin-card .cf { color:#fbbf24; }

.enter-btn {
  display:inline-flex; align-items:center; gap:8px;
  padding:10px 20px; border-radius:10px;
  font-size:13px; font-weight:600; margin-top:14px;
  border:none; cursor:pointer; font-family:var(--f);
  transition:all 0.2s; width:100%; justify-content:center;
}
.user-card .enter-btn { background:rgba(59,130,246,0.2); color:var(--blue); }
.user-card .enter-btn:hover { background:var(--blue); color:#fff; box-shadow:0 0 20px var(--blue-glow); }
.admin-card .enter-btn { background:rgba(245,158,11,0.2); color:var(--gold); }
.admin-card .enter-btn:hover { background:var(--gold); color:#07090f; box-shadow:0 0 20px var(--gold-glow); }

.landing-footer { font-size:12px; color:var(--muted); }
.landing-footer span { font-family:var(--fm); color:var(--muted2); }

/* ── AUTH MODAL ── */
.overlay {
  position:fixed; inset:0; z-index:100;
  background:rgba(0,0,0,0.7); backdrop-filter:blur(8px);
  display:flex; align-items:center; justify-content:center; padding:20px;
}
.auth-box {
  background:var(--card); border:1px solid var(--border2);
  border-radius:20px; padding:36px 32px; width:100%; max-width:420px;
  animation:popIn 0.3s cubic-bezier(.34,1.56,.64,1);
}
@keyframes popIn { from{opacity:0;transform:scale(0.92)} to{opacity:1;transform:scale(1)} }

.auth-head { text-align:center; margin-bottom:28px; }
.auth-avatar {
  width:60px; height:60px; border-radius:16px;
  display:flex; align-items:center; justify-content:center;
  font-size:30px; margin:0 auto 14px;
}
.auth-head h2 { font-size:22px; font-weight:700; margin-bottom:5px; }
.auth-head p  { font-size:13px; color:var(--muted2); }

.auth-tabs { display:flex; gap:0; background:var(--surface); border-radius:10px; padding:3px; margin-bottom:22px; }
.auth-tab {
  flex:1; padding:8px; text-align:center; font-size:13px; font-weight:600;
  border-radius:8px; border:none; background:transparent; cursor:pointer;
  font-family:var(--f); color:var(--muted); transition:all 0.2s;
}
.auth-tab.on { color:#fff; }

.inp-wrap { margin-bottom:14px; }
.inp-label { font-size:12px; font-weight:500; color:var(--muted2); display:block; margin-bottom:5px; }
.inp {
  width:100%; background:var(--surface); border:1px solid var(--border2);
  border-radius:10px; padding:11px 14px; font-size:14px; color:var(--text);
  font-family:var(--f); outline:none; transition:border-color 0.15s, box-shadow 0.15s;
}
.inp:focus { border-color:var(--blue); box-shadow:0 0 0 3px rgba(59,130,246,0.15); }
.inp::placeholder { color:var(--muted); }
.inp-admin:focus { border-color:var(--gold); box-shadow:0 0 0 3px rgba(245,158,11,0.15); }

select.inp { cursor:pointer; appearance:none;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='%235c6b8a'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E");
  background-repeat:no-repeat; background-position:right 14px center; }
textarea.inp { resize:vertical; min-height:80px; }

.submit-btn {
  width:100%; padding:12px; border-radius:10px;
  font-size:14px; font-weight:700; cursor:pointer;
  border:none; font-family:var(--f); transition:all 0.2s;
  display:flex; align-items:center; justify-content:center; gap:8px;
}
.submit-btn:disabled { opacity:0.5; cursor:not-allowed; }

.err-box {
  background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.3);
  border-radius:8px; padding:10px 14px; font-size:13px; color:#fca5a5;
  margin-bottom:14px;
}
.info-box {
  background:rgba(245,158,11,0.08); border:1px solid rgba(245,158,11,0.25);
  border-radius:8px; padding:10px 14px; font-size:12px; color:#fbbf24;
  margin-bottom:14px; font-family:var(--fm);
}
.close-btn {
  position:absolute; top:14px; right:14px;
  background:var(--surface); border:1px solid var(--border);
  border-radius:8px; padding:6px 10px; cursor:pointer;
  font-size:13px; color:var(--muted); font-family:var(--f);
}
.close-btn:hover { color:var(--text); border-color:var(--border2); }

/* ── APP LAYOUT ── */
.app { display:flex; min-height:100vh; }

.sidebar {
  width:250px; flex-shrink:0; min-height:100vh;
  background:var(--surface); border-right:1px solid var(--border);
  display:flex; flex-direction:column; position:sticky; top:0; height:100vh;
}
.sb-brand {
  padding:24px 20px 18px; border-bottom:1px solid var(--border);
}
.sb-logo-row { display:flex; align-items:center; gap:12px; margin-bottom:14px; }
.sb-logo {
  width:38px; height:38px; border-radius:11px;
  display:flex; align-items:center; justify-content:center; font-size:20px;
}
.sb-logo-text h1 { font-size:15px; font-weight:700; line-height:1.2; }
.sb-logo-text p  { font-size:10px; color:var(--muted); font-family:var(--fm); margin-top:2px; }

.user-pill {
  background:var(--card); border:1px solid var(--border);
  border-radius:10px; padding:10px 13px;
}
.user-pill-name { font-size:13px; font-weight:600; }
.user-pill-role {
  font-size:10px; font-family:var(--fm); margin-top:3px;
  padding:2px 7px; border-radius:6px; display:inline-block; margin-top:4px;
}

.sb-nav { padding:14px 10px; flex:1; overflow-y:auto; }
.sb-section-label { font-size:10px; font-family:var(--fm); color:var(--muted); letter-spacing:0.1em; text-transform:uppercase; padding:6px 10px 4px; }
.sb-item {
  display:flex; align-items:center; gap:10px;
  padding:9px 12px; border-radius:10px; cursor:pointer;
  font-size:13.5px; color:var(--muted2); transition:all 0.15s;
  border:1px solid transparent; margin-bottom:2px;
}
.sb-item:hover { background:var(--card); color:var(--text); }
.sb-item.on { color:var(--text); border-color:var(--border); font-weight:500; }
.sb-item .sb-icon { font-size:16px; width:22px; text-align:center; }
.sb-badge { margin-left:auto; font-size:10px; padding:2px 7px; border-radius:10px; font-weight:700; font-family:var(--fm); }

.sb-footer {
  padding:16px 20px; border-top:1px solid var(--border);
}
.online-dot { width:7px; height:7px; border-radius:50%; background:var(--green); display:inline-block; margin-right:5px; box-shadow:0 0 8px var(--green); }
.online-txt { font-size:11px; color:var(--muted); margin-bottom:10px; }
.logout-btn {
  width:100%; padding:9px; border-radius:9px;
  border:1px solid var(--border); background:transparent;
  color:var(--muted2); font-family:var(--f); font-size:13px; cursor:pointer;
  transition:all 0.15s; display:flex; align-items:center; justify-content:center; gap:6px;
}
.logout-btn:hover { border-color:rgba(239,68,68,0.4); color:var(--red); background:rgba(239,68,68,0.06); }

/* ── TOPBAR ── */
.main { flex:1; min-width:0; }
.topbar {
  padding:16px 28px; border-bottom:1px solid var(--border);
  display:flex; align-items:center; justify-content:space-between;
  background:rgba(6,8,16,0.8); backdrop-filter:blur(12px);
  position:sticky; top:0; z-index:10;
}
.topbar-left h2 { font-size:20px; font-weight:700; }
.topbar-left p  { font-size:12px; color:var(--muted2); margin-top:2px; }
.topbar-right   { display:flex; gap:10px; align-items:center; }
.chip { font-family:var(--fm); font-size:11px; padding:4px 10px; border-radius:20px; border:1px solid; }
.chip-blue   { color:var(--blue);  border-color:rgba(59,130,246,0.35);  background:rgba(59,130,246,0.08); }
.chip-gold   { color:var(--gold);  border-color:rgba(245,158,11,0.35);  background:rgba(245,158,11,0.08); }
.chip-green  { color:var(--green); border-color:rgba(16,185,129,0.35);  background:rgba(16,185,129,0.08); }
.chip-red    { color:var(--red);   border-color:rgba(239,68,68,0.35);   background:rgba(239,68,68,0.08); }
.chip-purple { color:var(--purple);border-color:rgba(139,92,246,0.35);  background:rgba(139,92,246,0.08); }

.content { padding:24px 28px; }

/* ── STAT CARDS ── */
.stats-row { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-bottom:20px; }
.stat-card {
  background:var(--card); border:1px solid var(--border);
  border-radius:var(--radius); padding:20px 18px; position:relative; overflow:hidden;
  transition:transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover { transform:translateY(-3px); }
.stat-card::after { content:''; position:absolute; top:0; left:0; right:0; height:2px; }
.sc-blue::after   { background:linear-gradient(90deg,transparent,var(--blue),transparent); }
.sc-green::after  { background:linear-gradient(90deg,transparent,var(--green),transparent); }
.sc-gold::after   { background:linear-gradient(90deg,transparent,var(--gold),transparent); }
.sc-red::after    { background:linear-gradient(90deg,transparent,var(--red),transparent); }
.sc-purple::after { background:linear-gradient(90deg,transparent,var(--purple),transparent); }
.stat-icon { position:absolute; top:16px; right:16px; font-size:22px; opacity:0.2; }
.stat-label { font-size:11px; font-family:var(--fm); color:var(--muted); text-transform:uppercase; letter-spacing:0.08em; margin-bottom:10px; }
.stat-val   { font-size:34px; font-weight:800; line-height:1; letter-spacing:-0.02em; }
.stat-sub   { font-size:11px; color:var(--muted2); margin-top:6px; }

/* ── CARD ── */
.c { background:var(--card); border:1px solid var(--border); border-radius:var(--radius); }
.c-head { padding:16px 20px 14px; border-bottom:1px solid var(--border); display:flex; align-items:center; justify-content:space-between; }
.c-title { font-size:14px; font-weight:600; }
.c-sub   { font-size:11px; color:var(--muted2); margin-top:2px; }
.c-body  { padding:20px; }

/* ── BAR CHART ── */
.bar-chart { display:flex; flex-direction:column; gap:11px; }
.bar-row   { display:flex; align-items:center; gap:10px; }
.bar-lbl   { font-size:11px; color:var(--muted2); width:90px; text-align:right; flex-shrink:0; line-height:1.3; }
.bar-track { flex:1; height:28px; background:rgba(255,255,255,0.04); border-radius:7px; overflow:hidden; }
.bar-fill  { height:100%; border-radius:7px; display:flex; align-items:center; padding:0 10px; font-size:11px; font-family:var(--fm); font-weight:600; color:#fff; transition:width 1.2s cubic-bezier(.4,0,.2,1); min-width:32px; }
.bar-num   { font-size:11px; font-family:var(--fm); color:var(--muted2); width:28px; flex-shrink:0; }

/* ── DIAL ── */
.dial-wrap { display:flex; flex-direction:column; align-items:center; }
.dial-ring { position:relative; width:155px; height:155px; }
.dial-ring svg { transform:rotate(-90deg); }
.dial-center { position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); text-align:center; }
.dial-pct { font-size:34px; font-weight:800; }
.dial-sub { font-size:11px; color:var(--muted2); margin-top:2px; }
.dial-legend { display:flex; gap:14px; margin-top:14px; flex-wrap:wrap; justify-content:center; }
.dl-item { display:flex; align-items:center; gap:5px; font-size:11px; color:var(--muted2); }
.dl-dot  { width:8px; height:8px; border-radius:50%; }

/* ── MONTH CHART ── */
.month-chart { display:flex; align-items:flex-end; gap:6px; height:90px; }
.month-bar-wrap { flex:1; display:flex; flex-direction:column; align-items:center; gap:4px; height:100%; }
.month-bar { width:100%; border-radius:5px 5px 0 0; transition:height 0.8s cubic-bezier(.4,0,.2,1); min-height:4px; }
.month-lbl { font-size:10px; color:var(--muted); font-family:var(--fm); }

/* ── NPS ── */
.nps-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; }
.nps-seg { text-align:center; padding:14px 10px; background:var(--card2); border:1px solid var(--border); border-radius:10px; }
.nps-val { font-size:28px; font-weight:800; line-height:1; }
.nps-lbl { font-size:10px; color:var(--muted); font-family:var(--fm); text-transform:uppercase; letter-spacing:0.07em; margin-top:4px; }
.nps-range { font-size:9px; color:var(--muted); font-family:var(--fm); margin-top:3px; }

/* ── TABLE ── */
.tbl-wrap { overflow-x:auto; }
table { width:100%; border-collapse:collapse; font-size:13px; }
thead th { padding:10px 14px; text-align:left; font-size:11px; font-weight:500; color:var(--muted); font-family:var(--fm); text-transform:uppercase; letter-spacing:0.07em; border-bottom:1px solid var(--border); white-space:nowrap; }
tbody tr { border-bottom:1px solid var(--border); transition:background 0.12s; }
tbody tr:hover { background:rgba(255,255,255,0.02); }
tbody tr:last-child { border-bottom:none; }
td { padding:11px 14px; color:var(--text); vertical-align:middle; }
td.mono { font-family:var(--fm); font-size:11px; }

.cat-chip { display:inline-flex; align-items:center; gap:5px; padding:3px 9px; border-radius:6px; font-size:11px; font-weight:600; }
.stars { display:flex; gap:2px; }
.star { font-size:13px; }
.star.on { color:#f59e0b; }
.star.off { color:rgba(255,255,255,0.1); }
.sat-yes { color:var(--green); font-size:12px; font-weight:600; }
.sat-no  { color:var(--red);   font-size:12px; font-weight:600; }

/* ── FEEDBACK FORM ── */
.form-wrap { max-width:640px; }
.form-section { background:var(--card); border:1px solid var(--border); border-radius:var(--radius); padding:24px; margin-bottom:16px; }
.fs-title { font-size:15px; font-weight:700; margin-bottom:4px; }
.fs-sub   { font-size:12px; color:var(--muted2); margin-bottom:18px; }
.two-col  { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.inp-g    { margin-bottom:14px; }

.rating-row { display:flex; gap:10px; }
.r-btn {
  width:50px; height:50px; border-radius:12px; border:1px solid var(--border2);
  background:var(--card2); font-size:22px; cursor:pointer;
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  transition:all 0.15s; gap:2px;
}
.r-btn span.r-lbl { font-size:9px; font-family:var(--fm); color:var(--muted); }
.r-btn:hover { border-color:var(--gold); }
.r-btn.on { background:rgba(245,158,11,0.15); border-color:var(--gold); }

.nps-row { display:flex; gap:4px; }
.nps-btn {
  flex:1; height:36px; border-radius:7px; border:1px solid var(--border);
  background:var(--card2); color:var(--muted2); font-size:12px; font-weight:600;
  cursor:pointer; transition:all 0.15s; font-family:var(--f);
}
.nps-btn:hover { background:var(--card); color:var(--text); }
.nps-btn.np  { background:rgba(239,68,68,0.15);  border-color:var(--red);   color:var(--red); }
.nps-btn.nm  { background:rgba(245,158,11,0.15); border-color:var(--gold);  color:var(--gold); }
.nps-btn.nn  { background:rgba(16,185,129,0.15); border-color:var(--green); color:var(--green); }

.sat-toggle { display:flex; gap:10px; }
.sat-btn {
  flex:1; padding:12px; border-radius:10px; border:1px solid var(--border);
  background:var(--card2); color:var(--muted2); font-size:14px; font-weight:600;
  cursor:pointer; transition:all 0.15s; font-family:var(--f); text-align:center;
}
.sat-btn.yes { background:rgba(16,185,129,0.15); border-color:var(--green); color:var(--green); }
.sat-btn.no  { background:rgba(239,68,68,0.15);  border-color:var(--red);   color:var(--red); }

.tag-grid { display:flex; flex-wrap:wrap; gap:7px; }
.tag-btn {
  padding:6px 12px; border-radius:20px; border:1px solid var(--border);
  background:var(--card2); color:var(--muted2); font-size:12px; cursor:pointer; transition:all 0.15s;
}
.tag-btn.on { background:rgba(59,130,246,0.12); border-color:rgba(59,130,246,0.4); color:var(--blue); }

.action-btn {
  padding:13px 32px; border-radius:11px; border:none;
  font-size:15px; font-weight:700; cursor:pointer; font-family:var(--f);
  transition:all 0.2s; display:inline-flex; align-items:center; gap:8px;
}
.action-btn:disabled { opacity:0.5; cursor:not-allowed; }
.btn-blue { background:var(--blue); color:#fff; }
.btn-blue:hover { background:#2563eb; box-shadow:0 0 24px var(--blue-glow); }

/* ── SUCCESS BOX ── */
.success-box { text-align:center; padding:48px 24px; }
.success-icon { font-size:60px; margin-bottom:18px; animation:bounce 0.6s cubic-bezier(.34,1.56,.64,1); }
@keyframes bounce { from{transform:scale(0.5)} to{transform:scale(1)} }
.success-box h2 { font-size:26px; font-weight:800; margin-bottom:8px; }
.success-box p  { font-size:14px; color:var(--muted2); margin-bottom:20px; }
.ref-code {
  display:inline-block; font-family:var(--fm); font-size:22px; font-weight:700;
  color:var(--green); background:rgba(16,185,129,0.1); border:1px solid rgba(16,185,129,0.3);
  border-radius:12px; padding:12px 28px; margin-bottom:20px; letter-spacing:0.05em;
}

/* ── MY HISTORY ── */
.history-list { display:flex; flex-direction:column; gap:12px; }
.history-item {
  background:var(--card); border:1px solid var(--border); border-radius:var(--radius);
  padding:18px 20px; transition:border-color 0.15s;
}
.history-item:hover { border-color:var(--border2); }
.hi-header { display:flex; align-items:flex-start; justify-content:space-between; margin-bottom:12px; gap:10px; }
.hi-id    { font-family:var(--fm); font-size:13px; color:var(--blue); font-weight:600; }
.hi-date  { font-family:var(--fm); font-size:11px; color:var(--muted); margin-top:3px; }
.hi-meta  { display:flex; gap:10px; flex-wrap:wrap; align-items:center; }
.hi-comment { margin-top:10px; font-size:13px; color:var(--muted2); line-height:1.6; font-style:italic; }

/* ── EMPTY ── */
.empty { text-align:center; padding:60px 20px; color:var(--muted); }
.empty-icon { font-size:44px; margin-bottom:14px; }
.empty p { font-size:14px; }

/* ── LOADER ── */
.spin { width:22px; height:22px; border:2px solid rgba(255,255,255,0.1); border-top-color:currentColor; border-radius:50%; animation:spin 0.7s linear infinite; display:inline-block; }
@keyframes spin { to{transform:rotate(360deg)} }
.loading-center { display:flex; justify-content:center; padding:60px; }

/* ── TOAST ── */
.toast {
  position:fixed; top:20px; right:20px; z-index:999;
  background:var(--card); border:1px solid var(--border2);
  border-radius:12px; padding:13px 18px;
  display:flex; align-items:center; gap:10px; font-size:13px;
  box-shadow:0 8px 40px rgba(0,0,0,0.5);
  animation:slideIn 0.3s cubic-bezier(.34,1.56,.64,1);
}
@keyframes slideIn { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
.toast.ok  { border-color:rgba(16,185,129,0.4); }
.toast.err { border-color:rgba(239,68,68,0.4); }

@keyframes fadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
.fade-up { animation:fadeUp 0.3s ease; }

@media(max-width:900px){
  .stats-row { grid-template-columns:repeat(2,1fr); }
  .sidebar { display:none; }
  .two-col { grid-template-columns:1fr; }
  .portal-cards { grid-template-columns:1fr; }
}
`;

// ─── HELPERS ────────────────────────────────────────────────
function Stars({ n }) {
  return <div className="stars">{[1,2,3,4,5].map(i=><span key={i} className={`star ${i<=n?"on":"off"}`}>★</span>)}</div>;
}
function Spin() { return <span className="spin"/>; }
function Toast({ msg, type, done }) {
  useEffect(()=>{ const t=setTimeout(done,3000); return()=>clearTimeout(t); },[done]);
  return <div className={`toast ${type}`}>{type==="ok"?"✅":"❌"} {msg}</div>;
}

// ✅ FIX 1: CatChip — undefined id aur undefined label dono handle ho rahe hain
function CatChip({ id }) {
  if (!id) return (
    <span className="cat-chip" style={{background:"rgba(128,128,128,0.1)",color:"#888"}}>Unknown</span>
  );
  const c = CATS.find(x => x.id === id) || { label: String(id), color:"#888", bg:"rgba(128,128,128,0.1)" };
  return (
    <span className="cat-chip" style={{background:c.bg, color:c.color}}>
      {(c.label || "Unknown").split(" &")[0]}
    </span>
  );
}


// ════════════════════════════════════════════════════════════
//  LANDING PAGE
// ════════════════════════════════════════════════════════════
function Landing({ onSelect }) {
  return (
    <div className="landing">
      <div className="landing-inner fade-up">
        <div className="landing-badge"><span/>Civic Issue Resolution Portal</div>
        <h1>Civic Portal<br/>Feedback System</h1>
        <p></p>

        <div className="portal-cards">
          <div className="portal-card user-card" onClick={()=>onSelect("citizen")}>
            <div className="card-icon-wrap">👤</div>
            <h3>Citizen Portal</h3>
            <p>Apna feedback submit karo aur issue resolution history dekho.</p>
            <div className="card-features">
              <div className="cf">Register / Login</div>
              <div className="cf">Rating ⭐ (1–5)</div>
              <div className="cf">Comment + Satisfaction</div>
              <div className="cf">Apna feedback history dekhe</div>
            </div>
            <button className="enter-btn">Enter Citizen Portal →</button>
          </div>

          <div className="portal-card admin-card" onClick={()=>onSelect("admin")}>
            <div className="card-icon-wrap">🔧</div>
            <h3>Admin / Authority</h3>
            <p>Dashboard dekhein, analytics monitor karo, reports export karo.</p>
            <div className="card-features">
              <div className="cf">Total feedback count</div>
              <div className="cf">Average rating + NPS</div>
              <div className="cf">Department-wise performance</div>
              <div className="cf">Graphs: month + dept wise</div>
            </div>
            <button className="enter-btn">Enter Admin Panel →</button>
          </div>
        </div>

        
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  AUTH MODAL
// ════════════════════════════════════════════════════════════
function AuthModal({ type, onLogin, onClose }) {
  const isAdmin = type==="admin";
  const [tab, setTab] = useState("login"); // login | register | forgot | reset-verify | reset-new
  const [form, setForm] = useState({ name:"", email:"", password:"", adminKey:"", answers:["","",""], newPassword:"" });
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [resetState, setResetState] = useState({ userId:null, questions:[], resetToken:null });
  const set = (k,v) => setForm(p=>({...p,[k]:v}));
  const setAnswer = (i,v) => setForm(p=>({ ...p, answers: p.answers.map((a,idx)=>idx===i?v:a) }));

  const accentColor = isAdmin ? "var(--gold)" : "var(--blue)";
  const accentBg    = isAdmin ? "rgba(245,158,11,0.1)" : "rgba(59,130,246,0.1)";

  // ── Login / Register ──
  const submit = async () => {
    setErr(""); setLoading(true);
    try {
      const body = tab==="login"
        ? { email:form.email, password:form.password }
        : { name:form.name, email:form.email, password:form.password, role:isAdmin?"admin":"citizen", adminKey:form.adminKey };
      const data = await api(`/auth/${tab}`, "POST", body);
      if(isAdmin && data.user.role!=="admin") throw new Error("Admin account required. Register with admin key.");
      if(!isAdmin && data.user.role==="admin") throw new Error("Use Admin panel for admin accounts.");
      onLogin(data.token, data.user);
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };

  // ── Forgot: Step 1 — send email, get questions ──
  const submitForgot = async () => {
    if(!form.email) return setErr("Email daalna zaroori hai");
    setErr(""); setLoading(true);
    try {
      const data = await api("/auth/forgot-password", "POST", { email: form.email });
      setResetState(p=>({ ...p, userId: data.userId, questions: data.questions||[] }));
      setTab("reset-verify");
      setInfo("Security questions ke jawab dein:");
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };

  // ── Forgot: Step 2 — verify answers ──
  const submitVerify = async () => {
    if(form.answers.some(a=>!a.trim())) return setErr("Saare jawab bharna zaroori hai");
    setErr(""); setLoading(true);
    try {
      const data = await api("/auth/forgot-password/verify", "POST", { userId: resetState.userId, answers: form.answers });
      setResetState(p=>({ ...p, resetToken: data.resetToken }));
      setTab("reset-new");
      setInfo("");
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };

  // ── Forgot: Step 3 — set new password ──
  const submitNewPassword = async () => {
    if(!form.newPassword || form.newPassword.length < 6) return setErr("Password kam se kam 6 characters ka hona chahiye");
    setErr(""); setLoading(true);
    try {
      await api("/auth/reset-password", "POST", { resetToken: resetState.resetToken, newPassword: form.newPassword });
      setTab("login");
      setInfo("✅ Password reset ho gaya! Ab login karo.");
      setForm(p=>({...p, newPassword:""}));
    } catch(e){ setErr(e.message); }
    setLoading(false);
  };

  const goBack = () => { setTab("login"); setErr(""); setInfo(""); setResetState({ userId:null, questions:[], resetToken:null }); setForm(p=>({...p, answers:["","",""], newPassword:""})); };

  const isForgotFlow = tab==="forgot" || tab==="reset-verify" || tab==="reset-new";

  return (
    <div className="overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="auth-box" style={{position:"relative"}}>
        <button className="close-btn" onClick={onClose}>✕ Close</button>

        <div className="auth-head">
          <div className="auth-avatar" style={{background: isForgotFlow ? "rgba(139,92,246,0.1)" : accentBg}}>
            {isForgotFlow ? "🔑" : isAdmin ? "🔧" : "👤"}
          </div>
          <h2 style={{color: isForgotFlow ? "var(--purple)" : accentColor}}>
            {tab==="forgot" && "Password Reset"}
            {tab==="reset-verify" && "Security Questions"}
            {tab==="reset-new" && "Naya Password Set Karo"}
            {tab==="login" && (isAdmin ? "Admin / Authority" : "Citizen Portal")}
            {tab==="register" && (isAdmin ? "Admin Register" : "Register")}
          </h2>
          <p style={{color:"var(--muted2)",fontSize:13}}>
            {tab==="forgot" && "Apna registered email daalo"}
            {tab==="reset-verify" && "Apne security answers verify karo"}
            {tab==="reset-new" && "Kam se kam 6 characters ka password daalo"}
            {tab==="login" && (isAdmin ? "Secure admin login — analytics access" : "Login or register to submit feedback")}
            {tab==="register" && "Naya account banao"}
          </p>
        </div>

        {/* Tabs — only show for login/register */}
        {!isForgotFlow && (
          <div className="auth-tabs">
            <button className={`auth-tab ${tab==="login"?"on":""}`}
              style={tab==="login"?{background:accentColor,color:isAdmin?"#07090f":"#fff"}:{}}
              onClick={()=>{ setTab("login"); setErr(""); setInfo(""); }}>Login</button>
            <button className={`auth-tab ${tab==="register"?"on":""}`}
              style={tab==="register"?{background:accentColor,color:isAdmin?"#07090f":"#fff"}:{}}
              onClick={()=>{ setTab("register"); setErr(""); setInfo(""); }}>Register</button>
          </div>
        )}

        {isAdmin && tab==="register" && <div className="info-box">⚠️ Admin key required for admin registration</div>}
        {info && <div className="info-box">ℹ️ {info}</div>}
        {err  && <div className="err-box">❌ {err}</div>}

        {/* ── LOGIN FORM ── */}
        {tab==="login" && (<>
          <div className="inp-wrap">
            <label className="inp-label">Email Address</label>
            <input className={`inp ${isAdmin?"inp-admin":""}`} type="email" autoComplete="email" placeholder={isAdmin?"admin@example.com":"citizen@example.com"} value={form.email} onChange={e=>set("email",e.target.value)}/>
          </div>
          <div className="inp-wrap">
            <label className="inp-label">Password</label>
            <div style={{position:"relative"}}>
              <input className={`inp ${isAdmin?"inp-admin":""}`} type={showPassword?"text":"password"} autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={e=>set("password",e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} style={{paddingRight:42}}/>
              <button type="button" onClick={()=>setShowPassword(p=>!p)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--muted2)",fontSize:16,padding:0,lineHeight:1}}>
                {showPassword?"🙈":"👁️"}
              </button>
            </div>
          </div>
          <div style={{textAlign:"right",marginBottom:14}}>
            <button type="button" onClick={()=>{ setTab("forgot"); setErr(""); setInfo(""); }}
              style={{background:"none",border:"none",color:"var(--purple)",fontSize:12,cursor:"pointer",fontFamily:"var(--f)",textDecoration:"underline"}}>
              🔑 Password Reset
            </button>
          </div>
          <button className="submit-btn" disabled={loading} style={{background:accentColor,color:isAdmin?"#07090f":"#fff"}} onClick={submit}>
            {loading ? <Spin/> : "Login →"}
          </button>
        </>)}

        {/* ── REGISTER FORM ── */}
        {tab==="register" && (<>
          <div className="inp-wrap">
            <label className="inp-label">Full Name</label>
            <input className="inp" placeholder="Your full name" value={form.name} onChange={e=>set("name",e.target.value)}/>
          </div>
          <div className="inp-wrap">
            <label className="inp-label">Email Address</label>
            <input className={`inp ${isAdmin?"inp-admin":""}`} type="email" autoComplete="email" placeholder="your@email.com" value={form.email} onChange={e=>set("email",e.target.value)}/>
          </div>
          <div className="inp-wrap">
            <label className="inp-label">Password</label>
            <div style={{position:"relative"}}>
              <input className={`inp ${isAdmin?"inp-admin":""}`} type={showPassword?"text":"password"} autoComplete="new-password" placeholder="••••••••" value={form.password} onChange={e=>set("password",e.target.value)} style={{paddingRight:42}}/>
              <button type="button" onClick={()=>setShowPassword(p=>!p)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--muted2)",fontSize:16,padding:0,lineHeight:1}}>
                {showPassword?"🙈":"👁️"}
              </button>
            </div>
          </div>
          {isAdmin && (
            <div className="inp-wrap">
              <label className="inp-label">Admin Key</label>
              <input className="inp inp-admin" placeholder="Enter admin key" value={form.adminKey} onChange={e=>set("adminKey",e.target.value)}/>
            </div>
          )}
          <button className="submit-btn" disabled={loading} style={{background:accentColor,color:isAdmin?"#07090f":"#fff",marginTop:4}} onClick={submit}>
            {loading ? <Spin/> : "Create Account →"}
          </button>
        </>)}

        {/* ── FORGOT: Step 1 — Email ── */}
        {tab==="forgot" && (<>
          <div className="inp-wrap">
            <label className="inp-label">Registered Email</label>
            <input className="inp" type="email" placeholder="your@email.com" value={form.email} onChange={e=>set("email",e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitForgot()}/>
          </div>
          <button className="submit-btn" disabled={loading} style={{background:"var(--purple)",color:"#fff",marginBottom:10}} onClick={submitForgot}>
            {loading ? <Spin/> : "Security Questions Dekho →"}
          </button>
          <button type="button" onClick={goBack} style={{width:"100%",background:"none",border:"1px solid var(--border)",borderRadius:10,padding:"10px",color:"var(--muted2)",cursor:"pointer",fontFamily:"var(--f)",fontSize:13}}>
            ← Wapas Login pe
          </button>
        </>)}

        {/* ── FORGOT: Step 2 — Security Questions ── */}
        {tab==="reset-verify" && (<>
          {resetState.questions.map((q,i)=>(
            <div className="inp-wrap" key={i}>
              <label className="inp-label">Q{i+1}: {q.question}</label>
              <input className="inp" placeholder="Apna jawab likho…" value={form.answers[i]} onChange={e=>setAnswer(i,e.target.value)} onKeyDown={e=>e.key==="Enter"&&i===2&&submitVerify()}/>
            </div>
          ))}
          <button className="submit-btn" disabled={loading} style={{background:"var(--purple)",color:"#fff",marginBottom:10}} onClick={submitVerify}>
            {loading ? <Spin/> : "Verify Answers →"}
          </button>
          <button type="button" onClick={goBack} style={{width:"100%",background:"none",border:"1px solid var(--border)",borderRadius:10,padding:"10px",color:"var(--muted2)",cursor:"pointer",fontFamily:"var(--f)",fontSize:13}}>
            ← Wapas Login pe
          </button>
        </>)}

        {/* ── FORGOT: Step 3 — New Password ── */}
        {tab==="reset-new" && (<>
          <div className="inp-wrap">
            <label className="inp-label">Naya Password</label>
            <div style={{position:"relative"}}>
              <input className="inp" type={showNewPassword?"text":"password"} placeholder="Kam se kam 6 characters" value={form.newPassword} onChange={e=>set("newPassword",e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitNewPassword()} style={{paddingRight:42}}/>
              <button type="button" onClick={()=>setShowNewPassword(p=>!p)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"var(--muted2)",fontSize:16,padding:0,lineHeight:1}}>
                {showNewPassword?"🙈":"👁️"}
              </button>
            </div>
          </div>
          <button className="submit-btn" disabled={loading} style={{background:"var(--green)",color:"#fff",marginBottom:10}} onClick={submitNewPassword}>
            {loading ? <Spin/> : "✅ Password Reset Karo"}
          </button>
        </>)}

      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  CITIZEN APP
// ════════════════════════════════════════════════════════════
function CitizenApp({ token, user, onLogout }) {
  const [page, setPage] = useState("submit");
  const [toast, setToast] = useState(null);
  const showToast = (msg,type="ok") => setToast({msg,type});

  const navItems = [
    { id:"submit",  label:"Submit Feedback", icon:"✍️" },
    { id:"history", label:"My History",      icon:"📋" },
  ];

  const titles = {
    submit:  { h:"Submit Feedback",  s:"Resolved issue ka feedback do" },
    history: { h:"My History",       s:"Tumhare saare submitted feedbacks" },
  };
  const cur = titles[page];

  return (
    <div className="app">
      <style>{CSS}</style>
      {toast && <Toast msg={toast.msg} type={toast.type} done={()=>setToast(null)}/>}

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sb-brand">
          <div className="sb-logo-row">
            <div className="sb-logo" style={{background:"rgba(59,130,246,0.15)"}}>👤</div>
            <div className="sb-logo-text">
              <h1>Citizen Portal</h1>
              <p>Civic Feedback Portal</p>
            </div>
          </div>
          <div className="user-pill">
            <div className="user-pill-name">👤 {user.name}</div>
            <span className="user-pill-role" style={{background:"rgba(59,130,246,0.12)",color:"var(--blue)"}}>CITIZEN</span>
          </div>
        </div>

        <nav className="sb-nav">
          <div className="sb-section-label">Citizen Actions</div>
          {navItems.map(n=>(
            <div key={n.id} className={`sb-item ${page===n.id?"on":""}`}
              style={page===n.id?{background:"rgba(59,130,246,0.1)",borderColor:"rgba(59,130,246,0.25)",color:"var(--blue)"}:{}}
              onClick={()=>setPage(n.id)}>
              <span className="sb-icon">{n.icon}</span> {n.label}
            </div>
          ))}

          <div className="sb-section-label" style={{marginTop:16}}>Flow</div>
          {["Register/Login","Fill Feedback Form","Rating ⭐ (1–5)","Comment","Satisfaction Yes/No","Submit → MongoDB","Get Ref Code"].map((s,i)=>(
            <div key={i} style={{padding:"5px 12px",fontSize:11,color:"var(--muted)",display:"flex",gap:6,alignItems:"flex-start"}}>
              <span style={{color:"var(--blue)",fontWeight:700,flexShrink:0}}>{i+1}.</span>{s}
            </div>
          ))}
        </nav>

        <div className="sb-footer">
          <div className="online-txt"><span className="online-dot"/>Connected to Backend</div>
          <button className="logout-btn" onClick={onLogout}>🚪 Logout</button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        <div className="topbar">
          <div className="topbar-left">
            <h2>{cur.h}</h2>
            <p>{cur.s}</p>
          </div>
          <div className="topbar-right">
            <span className="chip chip-blue">👤 Citizen</span>
          </div>
        </div>

        <div className="content">
          {page==="submit"  && <FeedbackForm  token={token} user={user} showToast={showToast} goHistory={()=>setPage("history")}/>}
          {page==="history" && <MyHistory     token={token}/>}
        </div>
      </main>
    </div>
  );
}

// ── Feedback Form ────────────────────────────────────────────
function FeedbackForm({ token, user, showToast, goHistory }) {
  const [form, setForm] = useState({ issueId:"", category:"", rating:0, nps:null, satisfied:null, tags:[], comment:"", resolution:"", status:"Resolved", daysToResolve:"" });
  const [loading, setLoading] = useState(false);
  const [refCode, setRefCode] = useState("");
  const s = (k,v) => setForm(p=>({...p,[k]:v}));
  const tog = t => s("tags", form.tags.includes(t)?form.tags.filter(x=>x!==t):[...form.tags,t]);
  const npsClass = n => form.nps!==n?"": n>=9?"nn": n>=7?"nm":"np";

  const submit = async () => {
    if(!form.issueId||!form.category||!form.rating) return showToast("Issue ID, Category aur Rating zaroori hai","err");
    setLoading(true);
    try {
      const data = await api("/feedback","POST",form,token);
      setRefCode(data.refCode||"FB-"+Math.random().toString(36).slice(2,8).toUpperCase());
      showToast("Feedback successfully submitted! ✅");
    } catch(e){ showToast(e.message,"err"); }
    setLoading(false);
  };

  if(refCode) return (
    <div className="c fade-up" style={{maxWidth:520}}>
      <div className="success-box">
        <div className="success-icon">✅</div>
        <h2>Feedback Submit Ho Gaya!</h2>
        <p>Tumhara feedback civic authorities tak pahunch gaya. Dashboard live update ho gaya.</p>
        <div className="ref-code">{refCode}</div>
        <p style={{fontSize:12,color:"var(--muted)",marginBottom:24}}>Yeh reference code save kar lo.</p>
        <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
          <button className="action-btn btn-blue" onClick={()=>{setRefCode("");setForm({issueId:"",category:"",rating:0,nps:null,satisfied:null,tags:[],comment:"",resolution:"",status:"Resolved",daysToResolve:""});}}>
            ✍️ Naya Feedback
          </button>
          <button className="action-btn" style={{background:"var(--card2)",border:"1px solid var(--border)",color:"var(--text)"}} onClick={goHistory}>
            📋 History Dekho
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="form-wrap fade-up">

      {/* Section 1: Issue Details */}
      <div className="form-section">
        <div className="fs-title">📋 Issue Details</div>
        <div className="fs-sub">Resolved issue ki information bharo</div>
        <div className="two-col">
          <div className="inp-g">
            <label className="inp-label">Issue Reference ID *</label>
            <input className="inp" placeholder="e.g. CIR-2024101" value={form.issueId} onChange={e=>s("issueId",e.target.value)}/>
          </div>
          <div className="inp-g">
            <label className="inp-label">Department / Category *</label>
            <select className="inp" value={form.category} onChange={e=>s("category",e.target.value)}>
              <option value="">Select department…</option>
              {CATS.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div className="inp-g">
            <label className="inp-label">Resolution Status</label>
            <select className="inp" value={form.status} onChange={e=>s("status",e.target.value)}>
              <option>Resolved</option>
              <option>Partially Resolved</option>
              <option>Escalated</option>
            </select>
          </div>
          <div className="inp-g">
            <label className="inp-label">Days to Resolve</label>
            <input className="inp" type="number" min="1" placeholder="e.g. 3" value={form.daysToResolve} onChange={e=>s("daysToResolve",e.target.value)}/>
          </div>
        </div>
      </div>

      {/* Section 2: Rating */}
      <div className="form-section">
        <div className="fs-title">⭐ Rating (1–5)</div>
        <div className="fs-sub">Service quality ko rate karo</div>
        <div className="inp-g">
          <label className="inp-label">Overall Satisfaction *</label>
          <div className="rating-row">
            {["😤","😞","😐","😊","🤩"].map((e,i)=>(
              <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                <button className={`r-btn ${form.rating===i+1?"on":""}`} onClick={()=>s("rating",i+1)}>{e}</button>
                <span style={{fontSize:9,color:"var(--muted)",fontFamily:"var(--fm)"}}>{i+1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Satisfaction Yes/No */}
        <div className="inp-g">
          <label className="inp-label">Kya tum satisfied ho? *</label>
          <div className="sat-toggle">
            <button className={`sat-btn ${form.satisfied===true?"yes":""}`} onClick={()=>s("satisfied",true)}>👍 Yes, Satisfied</button>
            <button className={`sat-btn ${form.satisfied===false?"no":""}`} onClick={()=>s("satisfied",false)}>👎 No, Not Satisfied</button>
          </div>
        </div>

        {/* NPS */}
        <div className="inp-g">
          <label className="inp-label">Portal ko recommend karoge? (NPS 0–10)</label>
          <div className="nps-row">
            {Array.from({length:11},(_,i)=>(
              <button key={i} className={`nps-btn ${npsClass(i)}`} onClick={()=>s("nps",i)}>{i}</button>
            ))}
          </div>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"var(--muted)",marginTop:4}}>
            <span>Bilkul nahi</span><span>Zaroor karunga</span>
          </div>
        </div>
      </div>

      {/* Section 3: Tags */}
      <div className="form-section">
        <div className="fs-title">👍 Kya acha laga?</div>
        <div className="fs-sub">Jo bhi applicable ho select karo</div>
        <div className="tag-grid">
          {TAGS.map(t=>(
            <button key={t} className={`tag-btn ${form.tags.includes(t)?"on":""}`} onClick={()=>tog(t)}>{t}</button>
          ))}
        </div>
      </div>

      {/* Section 4: Comment */}
      <div className="form-section">
        <div className="fs-title">💬 Comment</div>
        <div className="fs-sub">Aur kuch batana chahte ho?</div>
        <div className="inp-g">
          <label className="inp-label">Resolution Quality</label>
          <select className="inp" value={form.resolution} onChange={e=>s("resolution",e.target.value)}>
            <option value="">Select…</option>
            <option>Fully resolved</option><option>Partially resolved</option>
            <option>Not resolved</option><option>Issue reoccurred</option>
          </select>
        </div>
        <div className="inp-g">
          <label className="inp-label">Tumhara Comment</label>
          <textarea className="inp" rows={3} placeholder="Apna experience batao…" value={form.comment} onChange={e=>s("comment",e.target.value)}/>
        </div>
      </div>

      <button className="action-btn btn-blue" onClick={submit} disabled={loading}>
        {loading ? <><Spin/> Submitting…</> : "Submit Feedback →"}
      </button>
    </div>
  );
}

// ── My History ───────────────────────────────────────────────
function MyHistory({ token }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{
    api("/feedback/mine","GET",null,token).then(d=>setItems(d.feedbacks||[])).catch(console.error).finally(()=>setLoading(false));
  },[token]);

  if(loading) return <div className="loading-center"><Spin/></div>;
  if(!items.length) return <div className="empty"><div className="empty-icon">📝</div><p>Abhi tak koi feedback submit nahi kiya.</p></div>;

  return (
    <div className="fade-up">
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
        <div style={{fontSize:14,fontWeight:600}}>Tumhare {items.length} Feedback</div>
        <span className="chip chip-blue">{items.length} records</span>
      </div>
      <div className="history-list">
        {items.map(f=>(
          <div key={f._id} className="history-item">
            <div className="hi-header">
              <div>
                <div className="hi-id">{f.issueId}</div>
                <div className="hi-date">{new Date(f.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</div>
              </div>
              <span className={`chip ${f.status==="Resolved"?"chip-green":f.status==="Escalated"?"chip-red":"chip-gold"}`}>{f.status}</span>
            </div>
            <div className="hi-meta">
              <CatChip id={f.category}/>
              <Stars n={f.rating}/>
              {f.satisfied!=null && <span className={f.satisfied?"sat-yes":"sat-no"}>{f.satisfied?"👍 Satisfied":"👎 Not Satisfied"}</span>}
              {f.nps!=null && <span style={{fontFamily:"var(--fm)",fontSize:11,color:"var(--muted2)"}}>NPS: <span style={{color:f.nps>=9?"var(--green)":f.nps>=7?"var(--gold)":"var(--red)"}}>{f.nps}</span>/10</span>}
              {f.daysToResolve && <span style={{fontSize:11,color:"var(--muted)",fontFamily:"var(--fm)"}}>{f.daysToResolve}d</span>}
            </div>
            {f.tags?.length>0 && <div style={{marginTop:8,display:"flex",gap:5,flexWrap:"wrap"}}>{f.tags.map(t=><span key={t} style={{fontSize:11,padding:"2px 8px",borderRadius:20,background:"rgba(59,130,246,0.1)",color:"var(--blue)",border:"1px solid rgba(59,130,246,0.25)"}}>{t}</span>)}</div>}
            {f.comment && <div className="hi-comment">"{f.comment}"</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  ADMIN APP
// ════════════════════════════════════════════════════════════
function AdminApp({ token, user, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [newCount, setNewCount] = useState(0);
  const showToast = (msg,type="ok") => setToast({msg,type});

  // Poll for new feedback
  useEffect(()=>{
    let prev = null;
    const poll = async () => {
      try {
        const d = await api("/analytics/summary","GET",null,token);
        if(prev!==null && d.total>prev){ setNewCount(n=>n+(d.total-prev)); showToast(`🔔 ${d.total-prev} naya feedback aaya!`); }
        prev=d.total;
      } catch{}
    };
    poll();
    const t = setInterval(poll,30000);
    return()=>clearInterval(t);
  },[token]);

  const navItems = [
    { id:"dashboard", label:"Analytics Dashboard", icon:"📊" },
    { id:"records",   label:"All Feedback",        icon:"📋", badge:newCount>0?newCount:null },
    { id:"monthly",   label:"Month-wise Graph",    icon:"📅" },
    { id:"dept",      label:"Dept Performance",    icon:"🏢" },
  ];

  const titles = {
    dashboard: { h:"Analytics Dashboard", s:"Live civic service quality metrics — auto-refresh 30s" },
    records:   { h:"All Feedback Records", s:"Filter karo, paginate karo, details dekho" },
    monthly:   { h:"Month-wise Graph",     s:"Monthly trend analysis" },
    dept:      { h:"Dept-wise Performance",s:"Department aur category breakdown" },
  };
  const cur = titles[page];

  return (
    <div className="app">
      <style>{CSS}</style>
      {toast && <Toast msg={toast.msg} type={toast.type} done={()=>setToast(null)}/>}

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sb-brand">
          <div className="sb-logo-row">
            <div className="sb-logo" style={{background:"rgba(245,158,11,0.15)"}}>🔧</div>
            <div className="sb-logo-text">
              <h1>Admin Panel</h1>
              <p>Authority Panel</p>
            </div>
          </div>
          <div className="user-pill">
            <div className="user-pill-name">🔧 {user.name}</div>
            <span className="user-pill-role" style={{background:"rgba(245,158,11,0.12)",color:"var(--gold)"}}>ADMIN</span>
          </div>
        </div>

        <nav className="sb-nav">
          <div className="sb-section-label">Admin Panel</div>
          {navItems.map(n=>(
            <div key={n.id} className={`sb-item ${page===n.id?"on":""}`}
              style={page===n.id?{background:"rgba(245,158,11,0.1)",borderColor:"rgba(245,158,11,0.25)",color:"var(--gold)"}:{}}
              onClick={()=>{ setPage(n.id); if(n.id==="records") setNewCount(0); }}>
              <span className="sb-icon">{n.icon}</span> {n.label}
              {n.badge && <span className="sb-badge" style={{background:"var(--red)",color:"#fff"}}>{n.badge}</span>}
            </div>
          ))}

          <div className="sb-section-label" style={{marginTop:16}}>Admin Flow</div>
          {["Admin Login","Dashboard dekhe","Total count + Avg rating","Dept-wise performance","Graphs: month + dept","Filter & Export"].map((s,i)=>(
            <div key={i} style={{padding:"5px 12px",fontSize:11,color:"var(--muted)",display:"flex",gap:6,alignItems:"flex-start"}}>
              <span style={{color:"var(--gold)",fontWeight:700,flexShrink:0}}>{i+1}.</span>{s}
            </div>
          ))}
        </nav>

        <div className="sb-footer">
          <div className="online-txt"><span className="online-dot"/>Auto-refresh: 30s</div>
          <button className="logout-btn" onClick={onLogout}>🚪 Logout</button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        <div className="topbar">
          <div className="topbar-left">
            <h2>{cur.h}</h2>
            <p>{cur.s}</p>
          </div>
          <div className="topbar-right">
            <span className="chip chip-green">● Live</span>
            <span className="chip chip-gold">🔧 Admin</span>
          </div>
        </div>

        <div className="content">
          {page==="dashboard" && <AdminDashboard  token={token}/>}
          {page==="records"   && <AdminRecords    token={token}/>}
          {page==="monthly"   && <MonthlyGraph    token={token}/>}
          {page==="dept"      && <DeptPerformance token={token}/>}
        </div>
      </main>
    </div>
  );
}

// ── Admin Dashboard ──────────────────────────────────────────
function AdminDashboard({ token }) {
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async()=>{
    try { setS(await api("/analytics/summary","GET",null,token)); } catch(e){console.error(e);}
    setLoading(false);
  },[token]);
  useEffect(()=>{ load(); const t=setInterval(load,30000); return()=>clearInterval(t); },[load]);

  if(loading) return <div className="loading-center"><Spin/></div>;
  if(!s) return <div className="empty"><div className="empty-icon">📭</div><p>Data nahi mila</p></div>;

  const r=65, circ=2*Math.PI*r, dash=(s.satPct/100)*circ;

  return (
    <div className="fade-up">
      {/* KPI Stats */}
      <div className="stats-row">
        {[
          { label:"Total Feedback", val:s.total,      unit:"",    icon:"💬", cls:"sc-blue"  },
          { label:"Average Rating", val:s.avgRating,  unit:"/5",  icon:"⭐", cls:"sc-gold"  },
          { label:"Satisfaction %", val:s.satPct+"%", unit:"",    icon:"😊", cls:"sc-green" },
          { label:"Net Promoter",   val:s.nps,        unit:" NPS",icon:"📈", cls:"sc-purple"},
        ].map(x=>(
          <div key={x.label} className={`stat-card ${x.cls}`}>
            <div className="stat-icon">{x.icon}</div>
            <div className="stat-label">{x.label}</div>
            <div className="stat-val" style={{color:"var(--text)"}}>{x.val}<span style={{fontSize:16,color:"var(--muted2)"}}>{x.unit}</span></div>
            <div className="stat-sub" style={{color:"var(--green)"}}>● Live data</div>
          </div>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1.5fr 1fr",gap:14,marginBottom:16}}>
        {/* Satisfaction Dial */}
        <div className="c">
          <div className="c-head"><div><div className="c-title">Satisfaction Rate</div><div className="c-sub">Citizens who rated ≥ 4 stars</div></div><span className="chip chip-green">Live</span></div>
          <div className="c-body">
            <div className="dial-wrap">
              <div className="dial-ring">
                <svg width="155" height="155" viewBox="0 0 155 155">
                  <defs><linearGradient id="dg" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#10b981"/><stop offset="100%" stopColor="#06b6d4"/></linearGradient></defs>
                  <circle cx="77.5" cy="77.5" r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12"/>
                  <circle cx="77.5" cy="77.5" r={r} fill="none" stroke="url(#dg)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${dash} ${circ}`}/>
                </svg>
                <div className="dial-center">
                  <div className="dial-pct" style={{color:"var(--green)"}}>{s.satPct}%</div>
                  <div className="dial-sub">Satisfied</div>
                </div>
              </div>
              <div className="dial-legend">
                {[{c:"var(--green)",l:"Satisfied (≥4⭐)"},{c:"var(--gold)",l:"Neutral (3⭐)"},{c:"var(--red)",l:"Dissatisfied"}].map(x=>(
                  <div key={x.l} className="dl-item"><div className="dl-dot" style={{background:x.c}}/>{x.l}</div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* NPS Breakdown */}
        <div className="c">
          <div className="c-head"><div><div className="c-title">NPS Breakdown</div><div className="c-sub">Net Promoter Score: {s.nps}</div></div><span className={`chip chip-${s.nps>=50?"green":s.nps>=0?"gold":"red"}`}>{s.nps} pts</span></div>
          <div className="c-body">
            <div className="nps-grid">
              {[{l:"Promoters",v:s.promoters,c:"var(--green)",r:"9–10"},{l:"Passives",v:s.passives,c:"var(--gold)",r:"7–8"},{l:"Detractors",v:s.detractors,c:"var(--red)",r:"0–6"}].map(x=>(
                <div key={x.l} className="nps-seg">
                  <div className="nps-val" style={{color:x.c}}>{x.v}</div>
                  <div className="nps-lbl">{x.l}</div>
                  <div className="nps-range">{x.r}</div>
                </div>
              ))}
            </div>
            <div style={{marginTop:16,padding:"12px",background:"var(--card2)",borderRadius:10,border:"1px solid var(--border)"}}>
              <div style={{fontSize:11,color:"var(--muted)",marginBottom:4,fontFamily:"var(--fm)"}}>AVG RESOLUTION TIME</div>
              <div style={{fontSize:28,fontWeight:800}}>{s.avgDays}<span style={{fontSize:14,color:"var(--muted2)"}}> days</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Feedback Preview */}
      <RecentFeedback token={token}/>
    </div>
  );
}

function RecentFeedback({ token }) {
  const [items, setItems] = useState([]);
  const load = useCallback(async()=>{
    try { const d=await api("/feedback?limit=5","GET",null,token); setItems(d.feedbacks||[]); } catch{}
  },[token]);
  useEffect(()=>{ load(); const t=setInterval(load,30000); return()=>clearInterval(t); },[load]);

  return (
    <div className="c">
      <div className="c-head"><div><div className="c-title">Latest Feedback</div><div className="c-sub">Auto-refreshes every 30 seconds</div></div><span className="chip chip-green">● Live</span></div>
      <div className="tbl-wrap">
        {!items.length ? <div className="empty"><div className="empty-icon">📭</div><p>Abhi koi feedback nahi aaya</p></div> :
          <table>
            <thead><tr><th>Issue ID</th><th>Citizen</th><th>Dept</th><th>Rating</th><th>Satisfied</th><th>NPS</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {items.map(f=>(
                <tr key={f._id}>
                  <td className="mono" style={{color:"var(--blue)"}}>{f.issueId}</td>
                  <td>{f.citizenName}</td>
                  <td><CatChip id={f.category}/></td>
                  <td><Stars n={f.rating}/></td>
                  <td>{f.satisfied!=null?<span className={f.satisfied?"sat-yes":"sat-no"}>{f.satisfied?"✅ Yes":"❌ No"}</span>:"—"}</td>
                  <td className="mono" style={{color:f.nps>=9?"var(--green)":f.nps>=7?"var(--gold)":"var(--red)"}}>{f.nps!=null?f.nps:"—"}</td>
                  <td><span className={`chip chip-${f.status==="Resolved"?"green":f.status==="Escalated"?"red":"gold"}`}>{f.status}</span></td>
                  <td className="mono" style={{color:"var(--muted)"}}>{new Date(f.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      </div>
    </div>
  );
}

// ── All Records (Admin) ──────────────────────────────────────
function AdminRecords({ token }) {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [cat, setCat] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async()=>{
    setLoading(true);
    try { const d=await api(`/feedback?page=${page}&limit=12${cat?`&category=${cat}`:""}`, "GET",null,token); setItems(d.feedbacks||[]); setTotal(d.total||0); } catch(e){console.error(e);}
    setLoading(false);
  },[token,page,cat]);
  useEffect(()=>{ load(); },[load]);

  return (
    <div className="fade-up">
      <div style={{display:"flex",gap:10,marginBottom:16,flexWrap:"wrap",alignItems:"center"}}>
        <select className="inp" style={{width:200}} value={cat} onChange={e=>{setCat(e.target.value);setPage(1);}}>
          <option value="">Sab Departments</option>
          {CATS.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <span className="chip chip-blue" style={{marginLeft:"auto"}}>{total} total records</span>
        <button className="action-btn" style={{background:"rgba(16,185,129,0.1)",border:"1px solid rgba(16,185,129,0.3)",color:"var(--green)",padding:"8px 16px",fontSize:13}} onClick={()=>{
          const csv = ["Issue ID,Citizen,Category,Rating,NPS,Satisfied,Status,Days,Date",
            ...items.map(f=>`${f.issueId},${f.citizenName},${f.category},${f.rating},${f.nps||""},${f.satisfied?"Yes":f.satisfied===false?"No":""},${f.status},${f.daysToResolve||""},${new Date(f.createdAt).toLocaleDateString()}`)
          ].join("\n");
          const a=document.createElement("a"); a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv); a.download="civic_feedback.csv"; a.click();
        }}>⬇ Export CSV</button>
      </div>
      <div className="c">
        {loading ? <div className="loading-center"><Spin/></div> :
          !items.length ? <div className="empty"><div className="empty-icon">📭</div><p>Koi record nahi mila</p></div> :
          <>
            <div className="tbl-wrap">
              <table>
                <thead><tr><th>Issue ID</th><th>Citizen</th><th>Dept</th><th>Rating</th><th>NPS</th><th>Satisfied</th><th>Comment</th><th>Status</th><th>Days</th><th>Date</th></tr></thead>
                <tbody>
                  {items.map(f=>(
                    <tr key={f._id}>
                      <td className="mono" style={{color:"var(--blue)"}}>{f.issueId}</td>
                      <td>{f.citizenName}</td>
                      <td><CatChip id={f.category}/></td>
                      <td><Stars n={f.rating}/></td>
                      <td className="mono" style={{color:f.nps>=9?"var(--green)":f.nps>=7?"var(--gold)":"var(--red)"}}>{f.nps!=null?f.nps:"—"}</td>
                      <td>{f.satisfied!=null?<span className={f.satisfied?"sat-yes":"sat-no"}>{f.satisfied?"✅":"❌"}</span>:"—"}</td>
                      <td style={{maxWidth:160,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",color:"var(--muted2)",fontSize:12}}>{f.comment||"—"}</td>
                      <td><span className={`chip chip-${f.status==="Resolved"?"green":f.status==="Escalated"?"red":"gold"}`}>{f.status}</span></td>
                      <td className="mono">{f.daysToResolve||"—"}</td>
                      <td className="mono" style={{color:"var(--muted)"}}>{new Date(f.createdAt).toLocaleDateString("en-IN")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{padding:"12px 18px",display:"flex",gap:10,justifyContent:"flex-end",borderTop:"1px solid var(--border)",alignItems:"center"}}>
              <button className="action-btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)} style={{background:"var(--card2)",border:"1px solid var(--border)",color:"var(--text)",padding:"7px 14px",fontSize:13}}>← Prev</button>
              <span style={{fontSize:12,color:"var(--muted)"}}>Page {page} · {total} total</span>
              <button className="action-btn" disabled={items.length<12} onClick={()=>setPage(p=>p+1)} style={{background:"var(--card2)",border:"1px solid var(--border)",color:"var(--text)",padding:"7px 14px",fontSize:13}}>Next →</button>
            </div>
          </>
        }
      </div>
    </div>
  );
}

// ── Monthly Graph ────────────────────────────────────────────
function MonthlyGraph({ token }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{
    api("/analytics/monthly","GET",null,token).then(d=>setData(d.months||[])).catch(()=>{
      setData([]);
    }).finally(()=>setLoading(false));
  },[token]);

  if(loading) return <div className="loading-center"><Spin/></div>;
  const maxScore = Math.max(...data.map(d=>d.score));
  const maxCount = Math.max(...data.map(d=>d.count));

  return (
    <div className="fade-up" style={{display:"flex",flexDirection:"column",gap:16}}>
      <div className="c">
        <div className="c-head">
          <div><div className="c-title">📅 Month-wise Satisfaction Score</div><div className="c-sub">7-month rolling average (out of 100)</div></div>
          <span className="chip chip-green">Trend</span>
        </div>
        <div className="c-body">
          <div style={{display:"flex",alignItems:"flex-end",gap:8,height:160,paddingTop:10}}>
            {data.map((d,i)=>(
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,height:"100%"}}>
                <div style={{fontSize:11,fontFamily:"var(--fm)",color:"var(--green)",fontWeight:600}}>{d.score}</div>
                <div style={{flex:1,width:"100%",display:"flex",alignItems:"flex-end"}}>
                  <div style={{width:"100%",height:`${(d.score/maxScore)*100}%`,background:`linear-gradient(180deg,var(--green),rgba(16,185,129,0.4))`,borderRadius:"6px 6px 0 0",minHeight:8,transition:"height 1s"}}/>
                </div>
                <div style={{fontSize:10,color:"var(--muted)",fontFamily:"var(--fm)"}}>{d.m}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="c">
        <div className="c-head">
          <div><div className="c-title">📊 Month-wise Feedback Count</div><div className="c-sub">Number of submissions per month</div></div>
        </div>
        <div className="c-body">
          <div style={{display:"flex",alignItems:"flex-end",gap:8,height:140,paddingTop:10}}>
            {data.map((d,i)=>(
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,height:"100%"}}>
                <div style={{fontSize:11,fontFamily:"var(--fm)",color:"var(--blue)",fontWeight:600}}>{d.count}</div>
                <div style={{flex:1,width:"100%",display:"flex",alignItems:"flex-end"}}>
                  <div style={{width:"100%",height:`${(d.count/maxCount)*100}%`,background:`linear-gradient(180deg,var(--blue),rgba(59,130,246,0.4))`,borderRadius:"6px 6px 0 0",minHeight:6,transition:"height 1s"}}/>
                </div>
                <div style={{fontSize:10,color:"var(--muted)",fontFamily:"var(--fm)"}}>{d.m}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="c">
        <div className="c-head"><div className="c-title">📈 Trend Summary</div></div>
        <div className="c-body">
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12}}>
            {[
              { label:"Best Month",  val: data.reduce((b,d)=>d.score>b.score?d:b,data[0]||{m:"—",score:0}).m,                      color:"var(--green)"  },
              { label:"Peak Feedback",val:data.reduce((b,d)=>d.count>b.count?d:b,data[0]||{m:"—",count:0}).m+" ("+data.reduce((b,d)=>d.count>b.count?d:b,data[0]||{count:0}).count+")", color:"var(--blue)" },
              { label:"Avg Score",   val: data.length?(data.reduce((s,d)=>s+d.score,0)/data.length).toFixed(0):0,                  color:"var(--gold)"   },
              { label:"Total",       val: data.reduce((s,d)=>s+d.count,0)+" submissions",                                          color:"var(--cyan)"   },
            ].map(x=>(
              <div key={x.label} style={{background:"var(--card2)",border:"1px solid var(--border)",borderRadius:10,padding:"14px 12px",textAlign:"center"}}>
                <div style={{fontSize:10,color:"var(--muted)",fontFamily:"var(--fm)",textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:6}}>{x.label}</div>
                <div style={{fontSize:18,fontWeight:700,color:x.color}}>{x.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Department Performance ───────────────────────────────────
function DeptPerformance({ token }) {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async()=>{
    try { const d=await api("/analytics/by-category","GET",null,token); setCats(d.categories||[]); } catch{}
    setLoading(false);
  },[token]);
  useEffect(()=>{ load(); const t=setInterval(load,30000); return()=>clearInterval(t); },[load]);

  if(loading) return <div className="loading-center"><Spin/></div>;
  const maxCount = cats.length ? Math.max(...cats.map(c=>c.count)) : 1;

  return (
    <div className="fade-up" style={{display:"flex",flexDirection:"column",gap:16}}>
      <div className="c">
        <div className="c-head"><div><div className="c-title">🏢 Department-wise Feedback Volume</div><div className="c-sub">Total submissions per department</div></div><span className="chip chip-gold">Live</span></div>
        <div className="c-body">
          {!cats.length ? <div className="empty"><div className="empty-icon">📊</div><p>Koi data nahi hai abhi</p></div> :
            <div className="bar-chart">
              {cats.map(c=>{
                const cat = CATS.find(x=>x.id===c._id)||{ label: c._id || "Unknown", color:"#888" };
                return (
                  <div key={c._id} className="bar-row">
                    <div className="bar-lbl">{(cat.label || "Unknown").replace(" &"," &\n")}</div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{width:`${(c.count/maxCount)*100}%`,background:cat.color}}>
                        {c.count}
                      </div>
                    </div>
                    <div className="bar-num">{c.count}</div>
                  </div>
                );
              })}
            </div>
          }
        </div>
      </div>

      <div className="c">
        <div className="c-head"><div><div className="c-title">⭐ Department-wise Average Rating</div><div className="c-sub">Avg satisfaction per department</div></div></div>
        <div className="c-body">
          {!cats.length ? <div className="empty"><div className="empty-icon">📊</div><p>Submit feedback to see data</p></div> :
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12}}>
              {cats.map(c=>{
                const cat = CATS.find(x=>x.id===c._id)||{ label: c._id || "Unknown", color:"#888", bg:"rgba(128,128,128,0.1)" };
                const avg = parseFloat(c.avgRating);
                return (
                  <div key={c._id} style={{background:cat.bg,border:`1px solid ${cat.color}30`,borderRadius:12,padding:"16px 14px",textAlign:"center"}}>
                    <div style={{fontSize:22,fontWeight:800,color:cat.color}}>{avg.toFixed(1)}</div>
                    <div style={{display:"flex",justifyContent:"center",margin:"6px 0"}}><Stars n={Math.round(avg)}/></div>
                    {/* ✅ FIX 2: DeptPerformance mein bhi label safely split ho raha hai */}
                    <div style={{fontSize:11,color:"var(--muted2)",fontWeight:600}}>{(cat.label || "Unknown").split(" &")[0]}</div>
                    <div style={{fontSize:10,color:"var(--muted)",fontFamily:"var(--fm)",marginTop:4}}>{c.count} feedbacks</div>
                  </div>
                );
              })}
            </div>
          }
        </div>
      </div>

      {/* Filter by department */}
      <div className="c">
        <div className="c-head"><div><div className="c-title">🔍 Quick Filter by Department</div><div className="c-sub">Kisi bhi dept ka recent feedback dekho</div></div></div>
        <div className="c-body">
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {CATS.map(c=>(
              <button key={c.id} onClick={()=>{}}
                style={{padding:"8px 14px",borderRadius:20,border:`1px solid ${c.color}40`,background:c.bg,color:c.color,cursor:"pointer",fontSize:12,fontWeight:600,fontFamily:"var(--f)"}}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  ROOT APP
// ════════════════════════════════════════════════════════════
export default function App() {
  const [screen,  setScreen]  = useState("landing");
  const [modal,   setModal]   = useState(null);
  const [token,   setToken]   = useState(null);
  const [user,    setUser]    = useState(null);

  // Restore session from localStorage on page load
  useEffect(() => {
    try {
      const savedToken = localStorage.getItem("cp_token");
      const savedUser  = JSON.parse(localStorage.getItem("cp_user") || "null");
      if (savedToken && savedUser) {
        setToken(savedToken);
        setUser(savedUser);
        setScreen(savedUser.role === "admin" ? "admin" : "citizen");
      }
    } catch {}
  }, []);

  const handleLogin = (t, u) => {
    setToken(t); setUser(u); setModal(null);
    setScreen(u.role === "admin" ? "admin" : "citizen");
    localStorage.setItem("cp_token", t);
    localStorage.setItem("cp_user", JSON.stringify(u));
  };

  const handleLogout = () => {
    setToken(null); setUser(null); setScreen("landing");
    localStorage.removeItem("cp_token");
    localStorage.removeItem("cp_user");
  };

  const handleSelect = type => setModal(type);

  return (
    <>
      <style>{CSS}</style>
      {screen==="landing" && <Landing onSelect={handleSelect}/>}
      {screen==="citizen" && token && <CitizenApp token={token} user={user} onLogout={handleLogout}/>}
      {screen==="admin"   && token && <AdminApp   token={token} user={user} onLogout={handleLogout}/>}
      {modal && <AuthModal type={modal} onLogin={handleLogin} onClose={()=>setModal(null)}/>}
    </>
  );
}

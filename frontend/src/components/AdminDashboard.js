import React, { useState, useEffect } from 'react';
import axios from 'axios';

// ── Global CSS ────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn  { from{opacity:0} to{opacity:1} }
  @keyframes spin    { to{transform:rotate(360deg)} }
  @keyframes pulseRed{ 0%,100%{box-shadow:0 0 0 0 rgba(185,28,28,0.35)} 60%{box-shadow:0 0 0 9px rgba(185,28,28,0)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(14px)} to{opacity:1;transform:translateX(0)} }
  @keyframes floatUp { 0%{transform:translateY(0)} 50%{transform:translateY(-4px)} 100%{transform:translateY(0)} }

  .fa { animation: fadeUp  0.4s ease both; }
  .fi { animation: fadeIn  0.3s ease both; }
  .si { animation: slideIn 0.35s ease both; }

  ::-webkit-scrollbar       { width: 5px; }
  ::-webkit-scrollbar-track { background: #fdf6f0; }
  ::-webkit-scrollbar-thumb { background: #e8c8c0; border-radius: 3px; }

  input:-webkit-autofill {
    -webkit-box-shadow: 0 0 0 40px #fff8f5 inset !important;
    -webkit-text-fill-color: #1c0a0a !important;
  }

  .nav-item       { transition: background .15s, color .15s; cursor: pointer; user-select: none; }
  .nav-item:hover { background: #fdf0ed !important; color: #b91c1c !important; }
  .nav-item.active{ background: #fef0ee !important; color: #b91c1c !important; border-color: #f8c9c4 !important; }

  .donor-row       { transition: background .12s; }
  .donor-row:hover { background: #fff5f3 !important; }

  .stat-card       { transition: border-color .2s, transform .2s, box-shadow .2s; cursor: default; }
  .stat-card:hover { transform: translateY(-3px); box-shadow: 0 16px 40px rgba(185,28,28,0.1) !important; }

  .chip            { transition: all .15s; cursor: pointer; border: none; }
  .chip:hover      { background: #fee2e2 !important; color: #b91c1c !important; }
  .chip.on         { background: #b91c1c !important; color: #fff !important; }

  .del-btn         { transition: all .14s; cursor: pointer; }
  .del-btn:hover   { background: #fef2f2 !important; color: #b91c1c !important; border-color: #fca5a5 !important; }

  .tog-btn         { transition: all .14s; cursor: pointer; }
  .tog-btn:hover   { background: #f0fdf4 !important; color: #16a34a !important; border-color: #86efac !important; }

  .login-inp:focus { border-color: #b91c1c !important; box-shadow: 0 0 0 3px rgba(185,28,28,0.08) !important; outline: none; }
  .search-inp:focus{ border-color: #e8bab4 !important; outline: none; }
  .login-btn:hover { background: #991b1b !important; box-shadow: 0 6px 24px rgba(185,28,28,0.35) !important; }

  .pg-btn          { transition: all .14s; cursor: pointer; }
  .pg-btn:hover    { border-color: #b91c1c !important; color: #b91c1c !important; background: #fff5f3 !important; }
  .pg-btn.pg-act   { background: #b91c1c !important; color: #fff !important; border-color: #b91c1c !important; font-weight: 600; cursor: default; }

  .ref-btn         { transition: all .14s; cursor: pointer; }
  .ref-btn:hover   { background: #fff5f3 !important; border-color: #f8c9c4 !important; color: #b91c1c !important; }

  .logout-btn      { transition: all .14s; cursor: pointer; }
  .logout-btn:hover{ background: #fef2f2 !important; color: #b91c1c !important; }
`;

// ── Design tokens — warm cream + red ─────────────────────────────────────
const C = {
  bg:        '#fdf6f0',
  bgWarm:    '#fef9f7',
  surface:   '#ffffff',
  surface2:  '#fff8f5',
  surface3:  '#fff3ef',
  border:    '#f0ddd8',
  border2:   '#e8c8c0',
  border3:   '#ddb5ac',
  text:      '#1c0a0a',
  text2:     '#5c3030',
  text3:     '#8c5a56',
  text4:     '#b08080',
  red:       '#b91c1c',
  redDark:   '#991b1b',
  redLight:  '#dc2626',
  redPale:   '#fff1f0',
  redMid:    '#fee2e2',
  redBorder: '#fca5a5',
  green:     '#16a34a',
  greenPale: '#f0fdf4',
  greenBorder:'#86efac',
  amber:     '#d97706',
  amberPale: '#fffbeb',
  blue:      '#2563eb',
  bluePale:  '#eff6ff',
};

const font  = '"Plus Jakarta Sans", system-ui, sans-serif';
const serif = '"Lora", Georgia, serif';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const BLOOD_COLORS = {
  'A+':'#b91c1c','A-':'#9f1239','B+':'#7c3aed','B-':'#6d28d9',
  'AB+':'#0369a1','AB-':'#075985','O+':'#15803d','O-':'#166534',
};
const PAGE_SIZE = 8;

// ── Helpers ───────────────────────────────────────────────────────────────
function bloodBadge(bg) {
  const c = BLOOD_COLORS[bg] || C.red;
  return {
    display:'inline-flex', alignItems:'center', justifyContent:'center',
    width:'44px', height:'44px',
    background: c + '14',
    border: `1.5px solid ${c}30`,
    borderRadius:'11px',
    fontFamily: serif,
    fontSize:'13px', fontWeight:600,
    color: c, flexShrink:0,
  };
}

function availBadge(yes) {
  return {
    display:'inline-flex', alignItems:'center', gap:'5px',
    padding:'4px 11px', borderRadius:'100px',
    fontSize:'11px', fontWeight:600,
    background: yes ? C.greenPale : '#fafafa',
    color: yes ? C.green : C.text4,
    border: `1px solid ${yes ? C.greenBorder : C.border}`,
  };
}

// ── Toast ─────────────────────────────────────────────────────────────────
function Toast({ msg, type, onClose }) {
  useEffect(() => {
    if (msg) { const t = setTimeout(onClose, 3400); return () => clearTimeout(t); }
  }, [msg, onClose]);
  if (!msg) return null;
  const cfg = {
    success: { bg:'#f0fdf4', border:'#86efac', color:'#15803d', icon:'✓' },
    error:   { bg:'#fff1f0', border:'#fca5a5', color:'#b91c1c', icon:'✕' },
    info:    { bg:C.surface, border:C.border2,  color:C.text3,   icon:'·' },
  }[type] || {};
  return (
    <div className="si" style={{
      position:'fixed', bottom:'24px', right:'24px',
      background: cfg.bg, border:`1px solid ${cfg.border}`,
      borderRadius:'12px', padding:'13px 18px',
      fontSize:'13px', fontWeight:500, color:cfg.color,
      display:'flex', alignItems:'center', gap:'10px',
      boxShadow:'0 8px 32px rgba(185,28,28,0.12)',
      zIndex:9999, maxWidth:'360px', fontFamily:font,
    }}>
      <span style={{ fontSize:'15px', fontWeight:700 }}>{cfg.icon}</span>
      {msg}
    </div>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────
function StatCard({ icon, bg, color, value, label, sub, subColor, delay }) {
  return (
    <div className="stat-card fa" style={{
      animationDelay: delay,
      background: C.surface,
      border: `1.5px solid ${C.border}`,
      borderRadius:'16px', padding:'22px 24px',
      boxShadow:'0 2px 12px rgba(185,28,28,0.05)',
    }}>
      <div style={{
        width:'40px', height:'40px', borderRadius:'11px',
        background: bg, color: color,
        display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:'18px', marginBottom:'16px',
      }}>{icon}</div>
      <div style={{ fontFamily:serif, fontSize:'36px', fontWeight:500, color:C.text, lineHeight:1, marginBottom:'4px', letterSpacing:'-0.02em' }}>{value}</div>
      <div style={{ fontSize:'12px', color:C.text4, fontWeight:600, letterSpacing:'0.05em', textTransform:'uppercase' }}>{label}</div>
      {sub && <div style={{ fontSize:'12px', color:subColor||C.text4, marginTop:'8px', fontWeight:500 }}>{sub}</div>}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────
const AdminDashboard = () => {
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [donors, setDonors]       = useState([]);
  const [loading, setLoading]     = useState(false);
  const [fetching, setFetching]   = useState(false);
  const [search, setSearch]       = useState('');
  const [filterAvail, setFilterAvail] = useState('');
  const [activeChip, setActiveChip]   = useState('');
  const [page, setPage]           = useState(1);
  const [toast, setToast]         = useState({ msg:'', type:'info' });

  const showToast = (msg, type='info') => setToast({ msg, type });
  const hideToast = () => setToast({ msg:'', type:'info' });

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (token) { setIsLoggedIn(true); fetchDonors(); }
  }, []);

  // ── API ───────────────────────────────────────────────────────────────
  const handleLogin = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/admin/login',
        { email, password }, { headers:{ 'Content-Type':'application/json' } });
      localStorage.setItem('adminToken', res.data.token);
      setIsLoggedIn(true); fetchDonors();
      showToast('Welcome back, Admin!', 'success');
    } catch (err) {
      showToast('Login failed: ' + (err.response?.data?.error || 'Server error'), 'error');
    }
    setLoading(false);
  };

  const fetchDonors = async () => {
    setFetching(true);
    try {
      const token = localStorage.getItem('adminToken');
      const res = await axios.get('http://localhost:5000/api/donors',
        { headers:{ Authorization:`Bearer ${token}` } });
      setDonors(res.data.donors);
    } catch { showToast('Failed to load donors', 'error'); }
    setFetching(false);
  };

  const deleteDonor = async (id, name) => {
    if (!window.confirm(`Remove ${name} from the registry?`)) return;
    try {
      const token = localStorage.getItem('adminToken');
      await axios.delete(`http://localhost:5000/api/admin/donors/${id}`,
        { headers:{ Authorization:`Bearer ${token}` } });
      setDonors(prev => prev.filter(d => d._id !== id));
      showToast(`${name} removed successfully`, 'success');
    } catch (err) {
      showToast('Delete failed: ' + (err.response?.data?.error || 'Error'), 'error');
    }
  };

  const toggleAvail = async (donor) => {
    try {
      const token = localStorage.getItem('adminToken');
      await axios.patch(`http://localhost:5000/api/admin/donors/${donor._id}`,
        { available: !donor.available },
        { headers:{ Authorization:`Bearer ${token}` } });
    } catch { /* update locally as fallback */ }
    setDonors(prev => prev.map(d => d._id === donor._id ? { ...d, available: !d.available } : d));
    showToast(`${donor.name} marked ${!donor.available ? 'available' : 'unavailable'}`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false); setDonors([]);
    showToast('Signed out successfully', 'info');
  };

  // ── Derived data ─────────────────────────────────────────────────────
  const filtered = donors.filter(d => {
    const q = search.toLowerCase();
    const mSearch = !q || [d.name, d.city, d.phone].some(v => v?.toLowerCase().includes(q));
    const mAvail  = !filterAvail || (filterAvail === 'yes' ? d.available : !d.available);
    const mChip   = !activeChip  || d.bloodGroup === activeChip;
    return mSearch && mAvail && mChip;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated  = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const available  = donors.filter(d => d.available).length;
  const cities     = new Set(donors.map(d => d.city).filter(Boolean)).size;
  const rare       = donors.filter(d => ['O-','AB-','B-','A-'].includes(d.bloodGroup)).length;

  const handleChip = (bg) => {
    setActiveChip(prev => prev === bg ? '' : bg);
    setPage(1);
  };

  // ── LOGIN ─────────────────────────────────────────────────────────────
  if (!isLoggedIn) return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{
        minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center',
        background: `linear-gradient(135deg, #fdf2ee 0%, #fff8f5 50%, #fdf0f0 100%)`,
        fontFamily:font, padding:'24px', position:'relative', overflow:'hidden',
      }}>
        {/* decorative blobs */}
        <div style={{ position:'absolute', top:'-10%', right:'-5%', width:'400px', height:'400px', background:'radial-gradient(circle, rgba(185,28,28,0.07) 0%, transparent 65%)', pointerEvents:'none' }}/>
        <div style={{ position:'absolute', bottom:'-10%', left:'-5%', width:'300px', height:'300px', background:'radial-gradient(circle, rgba(185,28,28,0.05) 0%, transparent 65%)', pointerEvents:'none' }}/>

        {/* decorative circles */}
        <div style={{ position:'absolute', top:'10%', left:'8%', width:'80px', height:'80px', border:'1.5px solid rgba(185,28,28,0.1)', borderRadius:'50%', pointerEvents:'none' }}/>
        <div style={{ position:'absolute', bottom:'15%', right:'10%', width:'120px', height:'120px', border:'1.5px solid rgba(185,28,28,0.08)', borderRadius:'50%', pointerEvents:'none' }}/>

        <div className="fa" style={{
          position:'relative', zIndex:1,
          width:'100%', maxWidth:'420px',
          background:C.surface,
          border:`1.5px solid ${C.border}`,
          borderRadius:'24px', padding:'44px',
          boxShadow:'0 24px 80px rgba(185,28,28,0.1), 0 4px 16px rgba(0,0,0,0.04)',
        }}>
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:'14px', marginBottom:'10px' }}>
            <div style={{
              width:'54px', height:'54px',
              background: `linear-gradient(135deg, #b91c1c, #dc2626)`,
              borderRadius:'15px',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:'26px',
              boxShadow:'0 8px 24px rgba(185,28,28,0.3)',
              animation:'pulseRed 2.5s ease infinite',
            }}>🩸</div>
            <div>
              <div style={{ fontFamily:serif, fontSize:'22px', fontWeight:600, color:C.text, letterSpacing:'-0.02em' }}>Blood Donor Finder</div>
              <div style={{ fontSize:'11px', color:C.text4, fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', marginTop:'1px' }}>Admin Portal</div>
            </div>
          </div>

          <div style={{ width:'40px', height:'2px', background:`linear-gradient(90deg, ${C.red}, transparent)`, borderRadius:'2px', margin:'20px 0 22px' }}/>

          <p style={{ fontSize:'13px', color:C.text3, marginBottom:'28px', lineHeight:1.65, fontWeight:300 }}>
            Sign in to manage the donor registry, update availability, and oversee platform activity.
          </p>

          <form onSubmit={handleLogin}>
            <label style={{ display:'block', fontSize:'11px', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', color:C.text3, marginBottom:'7px' }}>Email address</label>
            <input className="login-inp" style={{
              width:'100%', background:C.surface2, border:`1.5px solid ${C.border2}`,
              borderRadius:'11px', padding:'13px 16px', fontSize:'14px', color:C.text,
              fontFamily:font, marginBottom:'18px', transition:'border-color .2s, box-shadow .2s',
            }} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@blood.com" required />

            <label style={{ display:'block', fontSize:'11px', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', color:C.text3, marginBottom:'7px' }}>Password</label>
            <input className="login-inp" style={{
              width:'100%', background:C.surface2, border:`1.5px solid ${C.border2}`,
              borderRadius:'11px', padding:'13px 16px', fontSize:'14px', color:C.text,
              fontFamily:font, marginBottom:'26px', transition:'border-color .2s, box-shadow .2s',
            }} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />

            <button type="submit" disabled={loading} className="login-btn" style={{
              width:'100%', background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
              color:'#fff', border:'none', borderRadius:'12px', padding:'14px',
              fontSize:'14px', fontWeight:600, fontFamily:font,
              cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1,
              display:'flex', alignItems:'center', justifyContent:'center', gap:'8px',
              boxShadow:'0 4px 20px rgba(185,28,28,0.3)',
              transition:'background .2s, box-shadow .2s, opacity .2s',
            }}>
              {loading
                ? <><div style={{ width:'16px', height:'16px', border:'2px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin .7s linear infinite' }}/> Signing in...</>
                : '→ Sign in to Dashboard'
              }
            </button>
          </form>

          <div style={{ marginTop:'24px', padding:'14px 16px', background:C.surface3, borderRadius:'10px', border:`1px solid ${C.border}` }}>
            <div style={{ fontSize:'11px', fontWeight:600, letterSpacing:'0.06em', textTransform:'uppercase', color:C.text4, marginBottom:'5px' }}>Default credentials</div>
            <div style={{ fontSize:'13px', color:C.text3, fontFamily:'monospace' }}>admin@blood.com · admin123</div>
          </div>
        </div>

        <Toast {...toast} onClose={hideToast} />
      </div>
    </>
  );

  // ── DASHBOARD ─────────────────────────────────────────────────────────
  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{ minHeight:'100vh', background:C.bg, fontFamily:font, color:C.text, display:'flex' }}>

        {/* ── SIDEBAR ── */}
        <aside style={{
          width:'240px', flexShrink:0,
          background:C.surface,
          borderRight:`1.5px solid ${C.border}`,
          display:'flex', flexDirection:'column',
          position:'sticky', top:0, height:'100vh',
          boxShadow:'2px 0 12px rgba(185,28,28,0.04)',
        }}>
          {/* Brand */}
          <div style={{ padding:'24px 20px 20px', borderBottom:`1px solid ${C.border}` }}>
            <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'8px' }}>
              <div style={{
                width:'38px', height:'38px',
                background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                borderRadius:'10px',
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'19px',
                boxShadow:'0 4px 12px rgba(185,28,28,0.25)',
              }}>🩸</div>
              <div>
                <div style={{ fontFamily:serif, fontSize:'15px', fontWeight:600, color:C.text, lineHeight:1.2 }}>Blood Donor</div>
                <div style={{ fontFamily:serif, fontSize:'15px', fontWeight:600, color:C.red, lineHeight:1.2 }}>Finder</div>
              </div>
            </div>
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'5px',
              background:C.redPale, border:`1px solid ${C.redBorder}`,
              borderRadius:'100px', padding:'3px 10px',
              fontSize:'10px', fontWeight:600, color:C.red, letterSpacing:'0.06em', textTransform:'uppercase',
            }}>
              <span style={{ width:'5px', height:'5px', borderRadius:'50%', background:C.red, animation:'pulseRed 2s ease infinite' }}/>
              Admin Portal
            </div>
          </div>

          {/* Nav — only Donors */}
          <nav style={{ padding:'20px 12px', flex:1 }}>
            <div style={{ fontSize:'10px', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:C.text4, padding:'0 8px', marginBottom:'8px' }}>Registry</div>

            <div className="nav-item active" style={{
              display:'flex', alignItems:'center', gap:'10px',
              padding:'10px 12px', borderRadius:'10px', marginBottom:'4px',
              fontSize:'13px', fontWeight:600, color:C.red,
              background:C.redPale, border:`1px solid ${C.redBorder}`,
            }}>
              <span style={{ fontSize:'16px' }}>👤</span>
              <span style={{ flex:1 }}>Donors</span>
              {donors.length > 0 && (
                <span style={{ fontSize:'10px', fontWeight:700, background:C.red, color:'#fff', borderRadius:'100px', padding:'2px 8px' }}>
                  {donors.length}
                </span>
              )}
            </div>

            {/* Quick stats in sidebar */}
            <div style={{ marginTop:'20px', padding:'0 4px' }}>
              <div style={{ fontSize:'10px', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase', color:C.text4, padding:'0 4px', marginBottom:'10px' }}>Quick Stats</div>

              {[
                { label:'Available', value:available, color:C.green, bg:C.greenPale },
                { label:'Cities',    value:cities,    color:C.blue,  bg:C.bluePale  },
                { label:'Rare Types',value:rare,      color:C.amber, bg:C.amberPale },
              ].map(s => (
                <div key={s.label} style={{
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  padding:'9px 12px', borderRadius:'9px', marginBottom:'5px',
                  background:C.bgWarm, border:`1px solid ${C.border}`,
                }}>
                  <span style={{ fontSize:'12px', color:C.text3, fontWeight:500 }}>{s.label}</span>
                  <span style={{
                    fontSize:'13px', fontWeight:700, color:s.color,
                    background:s.bg, borderRadius:'6px', padding:'1px 9px',
                  }}>{s.value}</span>
                </div>
              ))}
            </div>
          </nav>

          {/* Footer */}
          <div style={{ padding:'16px 12px', borderTop:`1px solid ${C.border}` }}>
            <div style={{
              padding:'10px 12px', marginBottom:'10px',
              background:C.surface3, borderRadius:'10px', border:`1px solid ${C.border}`,
            }}>
              <div style={{ fontSize:'11px', color:C.text4, fontWeight:600, marginBottom:'2px' }}>Signed in as</div>
              <div style={{ fontSize:'13px', color:C.text2, fontWeight:500 }}>Admin</div>
            </div>
            <button className="logout-btn" onClick={handleLogout} style={{
              width:'100%', display:'flex', alignItems:'center', gap:'9px',
              padding:'9px 12px', borderRadius:'9px',
              fontSize:'13px', fontWeight:500, color:C.text3,
              background:'transparent', border:`1px solid ${C.border}`,
              fontFamily:font, cursor:'pointer',
            }}>
              <span style={{ fontSize:'14px' }}>↩</span> Sign out
            </button>
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0 }}>

          {/* Topbar */}
          <header style={{
            borderBottom:`1.5px solid ${C.border}`,
            padding:'15px 28px',
            display:'flex', alignItems:'center', justifyContent:'space-between',
            background:C.surface,
            position:'sticky', top:0, zIndex:5,
            boxShadow:'0 2px 8px rgba(185,28,28,0.04)',
          }}>
            <div>
              <div style={{ fontSize:'11px', color:C.text4, fontWeight:500, marginBottom:'2px' }}>Blood Donor Finder · Admin Portal</div>
              <div style={{ fontFamily:serif, fontSize:'20px', fontWeight:600, color:C.text, letterSpacing:'-0.01em' }}>Donor Registry</div>
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
              <button onClick={fetchDonors} className="ref-btn" style={{
                background:C.surface2, border:`1.5px solid ${C.border2}`,
                borderRadius:'9px', padding:'8px 16px', fontSize:'12px',
                color:C.text3, fontFamily:font, fontWeight:600,
                display:'flex', alignItems:'center', gap:'6px',
                cursor:'pointer',
              }}>↻ Refresh</button>
              <div style={{
                display:'flex', alignItems:'center', gap:'8px',
                background:C.redPale, border:`1px solid ${C.redBorder}`,
                borderRadius:'100px', padding:'6px 14px 6px 8px',
                fontSize:'12px', color:C.red, fontWeight:600,
              }}>
                <div style={{
                  width:'24px', height:'24px', borderRadius:'50%',
                  background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'11px', color:'#fff', fontWeight:700,
                }}>A</div>
                Admin
              </div>
            </div>
          </header>

          <main style={{ padding:'28px', flex:1 }}>

            {/* ── STAT CARDS ── */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'16px', marginBottom:'28px' }}>
              <StatCard
                icon="🩸" bg={`linear-gradient(135deg, rgba(185,28,28,0.12), rgba(220,38,38,0.08))`} color={C.red}
                value={donors.length} label="Total Donors"
                sub={`${available} available now`} subColor={C.green} delay="0s"
              />
              <StatCard
                icon="✓" bg={C.greenPale} color={C.green}
                value={available} label="Available Now"
                sub={donors.length ? `${Math.round(available/donors.length*100)}% of registry` : '—'} subColor={C.green} delay="0.07s"
              />
              <StatCard
                icon="📍" bg={C.bluePale} color={C.blue}
                value={cities} label="Cities Covered"
                sub="Across India" subColor={C.blue} delay="0.14s"
              />
              <StatCard
                icon="⚗️" bg={C.amberPale} color={C.amber}
                value={rare} label="Rare Blood Types"
                sub="O−  AB−  B−  A−" subColor={C.amber} delay="0.21s"
              />
            </div>

            {/* ── DONORS TABLE ── */}
            <div className="fa" style={{ animationDelay:'0.1s' }}>
              <div style={{
                background:C.surface, border:`1.5px solid ${C.border}`,
                borderRadius:'18px', overflow:'hidden',
                boxShadow:'0 4px 24px rgba(185,28,28,0.06)',
              }}>

                {/* Table header */}
                <div style={{
                  padding:'20px 24px', borderBottom:`1px solid ${C.border}`,
                  display:'flex', alignItems:'center', justifyContent:'space-between',
                  flexWrap:'wrap', gap:'14px',
                  background:`linear-gradient(135deg, #fff8f5, #ffffff)`,
                }}>
                  <div>
                    <div style={{ fontFamily:serif, fontSize:'17px', fontWeight:600, color:C.text, letterSpacing:'-0.01em' }}>All Donors</div>
                    <div style={{ fontSize:'12px', color:C.text4, marginTop:'2px' }}>{filtered.length} result{filtered.length !== 1 ? 's' : ''} found</div>
                  </div>
                  <div style={{ display:'flex', gap:'10px', flexWrap:'wrap' }}>
                    <input className="search-inp" style={{
                      background:C.surface2, border:`1.5px solid ${C.border}`,
                      borderRadius:'9px', padding:'8px 14px',
                      fontSize:'13px', color:C.text, fontFamily:font, width:'220px',
                      transition:'border-color .2s',
                    }} placeholder="🔍 Search name, city, phone..." value={search}
                      onChange={e => { setSearch(e.target.value); setPage(1); }} />

                    <select style={{
                      background:C.surface2, border:`1.5px solid ${C.border}`,
                      borderRadius:'9px', padding:'8px 28px 8px 12px',
                      fontSize:'13px', color:C.text2, fontFamily:font,
                      outline:'none', cursor:'pointer', appearance:'none',
                      backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238c5a56' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
                      backgroundRepeat:'no-repeat', backgroundPosition:'right 10px center',
                    }} value={filterAvail} onChange={e => { setFilterAvail(e.target.value); setPage(1); }}>
                      <option value="">All status</option>
                      <option value="yes">Available</option>
                      <option value="no">Unavailable</option>
                    </select>
                  </div>
                </div>

                {/* Blood group chips */}
                <div style={{
                  display:'flex', gap:'7px', flexWrap:'wrap',
                  padding:'14px 24px', borderBottom:`1px solid ${C.border}`,
                  background:C.bgWarm,
                  alignItems:'center',
                }}>
                  <span style={{ fontSize:'11px', fontWeight:600, color:C.text4, letterSpacing:'0.06em', textTransform:'uppercase', marginRight:'4px' }}>Filter:</span>
                  {BLOOD_GROUPS.map(bg => (
                    <button key={bg} className={`chip${activeChip === bg ? ' on' : ''}`} style={{
                      background: activeChip === bg ? C.red : C.redPale,
                      borderRadius:'100px', padding:'5px 14px',
                      fontSize:'12px', fontWeight:700,
                      color: activeChip === bg ? '#fff' : C.red,
                      fontFamily:font, cursor:'pointer',
                      transition:'all .14s',
                    }} onClick={() => handleChip(bg)}>{bg}</button>
                  ))}
                  {activeChip && (
                    <button className="chip" style={{
                      background:'transparent', border:`1px solid ${C.border2}`,
                      borderRadius:'100px', padding:'5px 13px',
                      fontSize:'12px', color:C.text4, fontFamily:font,
                    }} onClick={() => handleChip('')}>× Clear</button>
                  )}
                </div>

                {/* Table */}
                {fetching ? (
                  <div style={{ padding:'60px 24px', textAlign:'center' }}>
                    <div style={{ width:'28px', height:'28px', border:`2.5px solid ${C.border2}`, borderTopColor:C.red, borderRadius:'50%', animation:'spin .7s linear infinite', margin:'0 auto 14px' }}/>
                    <div style={{ fontSize:'13px', color:C.text4 }}>Loading donors...</div>
                  </div>
                ) : paginated.length === 0 ? (
                  <div style={{ padding:'64px 24px', textAlign:'center' }}>
                    <div style={{ fontSize:'40px', marginBottom:'14px' }}>🔍</div>
                    <div style={{ fontFamily:serif, fontSize:'18px', color:C.text, marginBottom:'6px' }}>No donors found</div>
                    <div style={{ fontSize:'13px', color:C.text4, lineHeight:1.6 }}>Try adjusting your search or blood group filter.</div>
                  </div>
                ) : (
                  <div style={{ overflowX:'auto' }}>
                    <table style={{ width:'100%', borderCollapse:'collapse', minWidth:'640px' }}>
                      <thead>
                        <tr style={{ background:C.bgWarm }}>
                          {['Blood Group','Donor Name','City','Phone','Status','Actions'].map(h => (
                            <th key={h} style={{
                              padding:'11px 18px', fontSize:'11px', fontWeight:700,
                              letterSpacing:'0.07em', textTransform:'uppercase',
                              color:C.text4, textAlign:'left',
                              borderBottom:`1.5px solid ${C.border}`,
                            }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {paginated.map((donor, i) => (
                          <tr key={donor._id} className="donor-row" style={{ background: i % 2 === 0 ? C.surface : C.bgWarm }}>
                            <td style={{ padding:'14px 18px', borderBottom:`1px solid ${C.border}`, verticalAlign:'middle' }}>
                              <div style={bloodBadge(donor.bloodGroup)}>{donor.bloodGroup}</div>
                            </td>
                            <td style={{ padding:'14px 18px', borderBottom:`1px solid ${C.border}`, verticalAlign:'middle' }}>
                              <div style={{ fontWeight:600, color:C.text, fontSize:'14px', marginBottom:'2px' }}>{donor.name}</div>
                              <div style={{ fontSize:'11px', color:C.text4, fontFamily:'monospace' }}>···{donor._id?.slice(-6)}</div>
                            </td>
                            <td style={{ padding:'14px 18px', borderBottom:`1px solid ${C.border}`, verticalAlign:'middle' }}>
                              <span style={{ fontSize:'13px', color:C.text2 }}>📍 {donor.city || '—'}</span>
                            </td>
                            <td style={{ padding:'14px 18px', borderBottom:`1px solid ${C.border}`, verticalAlign:'middle' }}>
                              <a href={`tel:${donor.phone}`} style={{ fontSize:'13px', color:C.red, textDecoration:'none', fontWeight:500 }}>
                                {donor.phone}
                              </a>
                            </td>
                            <td style={{ padding:'14px 18px', borderBottom:`1px solid ${C.border}`, verticalAlign:'middle' }}>
                              <span style={availBadge(donor.available)}>
                                <span style={{ width:'5px', height:'5px', borderRadius:'50%', background: donor.available ? C.green : C.text4 }}/>
                                {donor.available ? 'Available' : 'Unavailable'}
                              </span>
                            </td>
                            <td style={{ padding:'14px 18px', borderBottom:`1px solid ${C.border}`, verticalAlign:'middle' }}>
                              <div style={{ display:'flex', gap:'7px' }}>
                                <button className="tog-btn" onClick={() => toggleAvail(donor)} style={{
                                  background:C.greenPale, border:`1px solid ${C.greenBorder}`,
                                  borderRadius:'8px', padding:'6px 12px',
                                  fontSize:'11px', fontWeight:600, color:C.green, fontFamily:font,
                                  display:'flex', alignItems:'center', gap:'4px',
                                }}>⇄ Toggle</button>
                                <button className="del-btn" onClick={() => deleteDonor(donor._id, donor.name)} style={{
                                  background:C.redPale, border:`1px solid ${C.redBorder}`,
                                  borderRadius:'8px', padding:'6px 12px',
                                  fontSize:'11px', fontWeight:600, color:C.red, fontFamily:font,
                                  display:'flex', alignItems:'center', gap:'4px',
                                }}>✕ Remove</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Pagination */}
                {!fetching && filtered.length > PAGE_SIZE && (
                  <div style={{
                    padding:'14px 24px', borderTop:`1px solid ${C.border}`,
                    display:'flex', alignItems:'center', justifyContent:'space-between',
                    flexWrap:'wrap', gap:'10px', background:C.bgWarm,
                  }}>
                    <span style={{ fontSize:'12px', color:C.text4 }}>
                      Showing {(page-1)*PAGE_SIZE+1}–{Math.min(page*PAGE_SIZE, filtered.length)} of {filtered.length} donors
                    </span>
                    <div style={{ display:'flex', gap:'5px' }}>
                      <button className="pg-btn" onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} style={{
                        width:'32px', height:'32px', border:`1.5px solid ${C.border2}`,
                        borderRadius:'8px', background:C.surface, color:C.text3,
                        fontSize:'15px', fontFamily:font, display:'flex', alignItems:'center', justifyContent:'center',
                        opacity: page === 1 ? 0.4 : 1,
                      }}>‹</button>

                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                        .map((p, idx, arr) => (
                          <React.Fragment key={p}>
                            {idx > 0 && arr[idx-1] !== p-1 && (
                              <span style={{ color:C.text4, fontSize:'13px', display:'flex', alignItems:'center', padding:'0 2px' }}>…</span>
                            )}
                            <button className={`pg-btn${p === page ? ' pg-act' : ''}`} onClick={() => setPage(p)} style={{
                              width:'32px', height:'32px', border:`1.5px solid ${C.border2}`,
                              borderRadius:'8px', background:C.surface, color:C.text3,
                              fontSize:'13px', fontFamily:font, display:'flex', alignItems:'center', justifyContent:'center',
                            }}>{p}</button>
                          </React.Fragment>
                        ))}

                      <button className="pg-btn" onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages} style={{
                        width:'32px', height:'32px', border:`1.5px solid ${C.border2}`,
                        borderRadius:'8px', background:C.surface, color:C.text3,
                        fontSize:'15px', fontFamily:font, display:'flex', alignItems:'center', justifyContent:'center',
                        opacity: page === totalPages ? 0.4 : 1,
                      }}>›</button>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </main>
        </div>
      </div>

      <Toast {...toast} onClose={hideToast} />
    </>
  );
};

export default AdminDashboard;
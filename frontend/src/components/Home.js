import React from 'react';
import MapView from './MapView';
import AddDonor from './AddDonor';

// ── Global CSS ────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes fadeUp   { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes pulseRed { 0%,100%{box-shadow:0 0 0 0 rgba(185,28,28,0.35)} 60%{box-shadow:0 0 0 10px rgba(185,28,28,0)} }
  @keyframes float    { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  @keyframes shimmer  { 0%{opacity:0.6} 50%{opacity:1} 100%{opacity:0.6} }
  @keyframes spin     { to{transform:rotate(360deg)} }
  @keyframes slideUp  { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }

  .fa  { animation: fadeUp  0.5s ease both; }
  .fi  { animation: fadeIn  0.4s ease both; }

  ::-webkit-scrollbar       { width: 5px; }
  ::-webkit-scrollbar-track { background: #fdf6f0; }
  ::-webkit-scrollbar-thumb { background: #e8c8c0; border-radius: 3px; }

  .hero-stat        { transition: transform .2s, box-shadow .2s; }
  .hero-stat:hover  { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(185,28,28,0.12) !important; }

  .how-card         { transition: transform .2s, border-color .2s, box-shadow .2s; }
  .how-card:hover   { transform: translateY(-4px); border-color: #fca5a5 !important; box-shadow: 0 16px 40px rgba(185,28,28,0.1) !important; }

  .cta-btn          { transition: all .2s; cursor: pointer; }
  .cta-btn:hover    { background: #991b1b !important; transform: translateY(-2px); box-shadow: 0 10px 32px rgba(185,28,28,0.38) !important; }

  .sec-btn          { transition: all .2s; cursor: pointer; }
  .sec-btn:hover    { background: #fff1f0 !important; border-color: #fca5a5 !important; color: #b91c1c !important; }

  .blood-pill       { transition: all .15s; }
  .blood-pill:hover { transform: scale(1.08); }

  .map-wrap         { transition: box-shadow .2s; }
  .map-wrap:hover   { box-shadow: 0 16px 48px rgba(185,28,28,0.1) !important; }
`;

// ── Design tokens ─────────────────────────────────────────────────────────
const C = {
  bg:          '#fdf6f0',
  bgWarm:      '#fef9f7',
  surface:     '#ffffff',
  surface2:    '#fff8f5',
  surface3:    '#fff3ef',
  border:      '#f0ddd8',
  border2:     '#e8c8c0',
  text:        '#1c0a0a',
  text2:       '#5c3030',
  text3:       '#8c5a56',
  text4:       '#b08080',
  red:         '#b91c1c',
  redDark:     '#991b1b',
  redLight:    '#dc2626',
  redPale:     '#fff1f0',
  redMid:      '#fee2e2',
  redBorder:   '#fca5a5',
  green:       '#16a34a',
  greenPale:   '#f0fdf4',
  greenBorder: '#86efac',
  amber:       '#d97706',
  amberPale:   '#fffbeb',
  blue:        '#2563eb',
  bluePale:    '#eff6ff',
};

const font  = '"Plus Jakarta Sans", system-ui, sans-serif';
const serif = '"Lora", Georgia, serif';

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const BLOOD_COLORS = {
  'A+':'#b91c1c','A-':'#9f1239','B+':'#7c3aed','B-':'#6d28d9',
  'AB+':'#0369a1','AB-':'#075985','O+':'#15803d','O-':'#166534',
};

const HOW_STEPS = [
  {
    icon: '📍',
    title: 'Pin your location',
    desc:  'Drop a pin on the interactive map to set the donor\'s exact location — town level precision.',
    step:  '01',
  },
  {
    icon: '🩸',
    title: 'Fill donor details',
    desc:  'Enter name, blood group, and phone number. No account or login required.',
    step:  '02',
  },
  {
    icon: '🔍',
    title: 'Get found instantly',
    desc:  'Your listing goes live on the map. People in need can find and contact you directly.',
    step:  '03',
  },
];

const STATS = [
  { value: '8',    label: 'Blood groups covered', icon: '🩸', color: C.red,   bg: C.redPale   },
  { value: '3',    label: 'Lives saved per donor', icon: '❤️', color: C.green, bg: C.greenPale },
  { value: '56',   label: 'Days between donations', icon: '📅', color: C.blue,  bg: C.bluePale  },
  { value: '24/7', label: 'Always available',       icon: '⚡', color: C.amber, bg: C.amberPale },
];

// ── Home Component ────────────────────────────────────────────────────────
const Home = () => {
  const scrollToMap    = () => document.getElementById('live-map')?.scrollIntoView({ behavior:'smooth' });
  const scrollToDonate = () => document.getElementById('add-donor')?.scrollIntoView({ behavior:'smooth' });

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{
        minHeight: '100vh',
        background: `linear-gradient(160deg, #fdf2ee 0%, #fef9f7 50%, #fdf0f0 100%)`,
        fontFamily: font,
        color: C.text,
        position: 'relative',
        overflow: 'hidden',
      }}>

        {/* ── Fixed decorative blobs ── */}
        <div style={{ position:'fixed', top:'-8%', right:'-6%', width:'500px', height:'500px', background:'radial-gradient(circle, rgba(185,28,28,0.07) 0%, transparent 65%)', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', bottom:'-10%', left:'-6%', width:'400px', height:'400px', background:'radial-gradient(circle, rgba(185,28,28,0.05) 0%, transparent 65%)', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', top:'35%', left:'1%', width:'110px', height:'110px', border:`1.5px solid rgba(185,28,28,0.07)`, borderRadius:'50%', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', top:'18%', right:'3%', width:'70px', height:'70px', border:`1.5px solid rgba(185,28,28,0.06)`, borderRadius:'50%', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', bottom:'25%', right:'2%', width:'50px', height:'50px', border:`1.5px solid rgba(185,28,28,0.05)`, borderRadius:'50%', pointerEvents:'none', zIndex:0 }}/>

        <div style={{ position:'relative', zIndex:1 }}>

          {/* ══════════════════════════════════════════════
              HERO SECTION
          ══════════════════════════════════════════════ */}
          <section style={{
            maxWidth: '900px',
            margin: '0 auto',
            padding: '72px 24px 56px',
            textAlign: 'center',
          }}>

            {/* Tag */}
            <div className="fa" style={{ animationDelay:'0s' }}>
              <div style={{
                display:'inline-flex', alignItems:'center', gap:'8px',
                background: C.redPale, border:`1px solid ${C.redBorder}`,
                borderRadius:'100px', padding:'6px 20px 6px 12px',
                fontSize:'12px', fontWeight:600, color:C.red,
                letterSpacing:'0.06em', textTransform:'uppercase',
                marginBottom:'24px',
              }}>
                <span style={{ width:'7px', height:'7px', borderRadius:'50%', background:C.red, animation:'pulseRed 2s ease infinite' }}/>
                Blood Donor Finder · India
              </div>
            </div>

            {/* Headline */}
            <div className="fa" style={{ animationDelay:'0.06s' }}>
              <h1 style={{
                fontFamily: serif,
                fontSize: 'clamp(36px, 6vw, 62px)',
                fontWeight: 600,
                color: C.text,
                lineHeight: 1.08,
                letterSpacing: '-0.025em',
                marginBottom: '20px',
              }}>
                Find a blood donor{' '}
                <span style={{ color:C.red, fontStyle:'italic' }}>near you,</span>
                <br/>right now
              </h1>
            </div>

            {/* Sub */}
            <div className="fa" style={{ animationDelay:'0.12s' }}>
              <p style={{
                fontSize: '17px',
                color: C.text3,
                fontWeight: 300,
                lineHeight: 1.7,
                maxWidth: '520px',
                margin: '0 auto 36px',
              }}>
                A crowd-sourced map of verified blood donors across India.
                Search by blood group, find someone nearby, and connect instantly — no middleman, no waiting.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="fa" style={{ animationDelay:'0.18s', display:'flex', gap:'12px', justifyContent:'center', flexWrap:'wrap', marginBottom:'52px' }}>
              <button onClick={scrollToMap} className="cta-btn" style={{
                background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                color:'#fff', border:'none', borderRadius:'12px',
                padding:'14px 28px', fontSize:'14px', fontWeight:700,
                fontFamily:font, display:'flex', alignItems:'center', gap:'8px',
                boxShadow:'0 4px 20px rgba(185,28,28,0.28)',
                letterSpacing:'0.01em',
              }}>
                🗺️ View Live Map
              </button>
              <button onClick={scrollToDonate} className="sec-btn" style={{
                background:C.surface, color:C.red,
                border:`1.5px solid ${C.redBorder}`,
                borderRadius:'12px', padding:'14px 28px',
                fontSize:'14px', fontWeight:600, fontFamily:font,
                display:'flex', alignItems:'center', gap:'8px',
                cursor:'pointer',
              }}>
                🩸 Register as Donor
              </button>
            </div>

            {/* Blood group pills */}
            <div className="fa" style={{ animationDelay:'0.24s' }}>
              <div style={{ fontSize:'11px', fontWeight:600, color:C.text4, letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:'12px' }}>
                All blood groups covered
              </div>
              <div style={{ display:'flex', gap:'8px', justifyContent:'center', flexWrap:'wrap' }}>
                {BLOOD_GROUPS.map((bg, i) => {
                  const c = BLOOD_COLORS[bg];
                  return (
                    <div key={bg} className="blood-pill" style={{
                      animationDelay:`${0.28 + i * 0.04}s`,
                      background: c + '14',
                      border:`1.5px solid ${c}28`,
                      borderRadius:'100px', padding:'5px 16px',
                      fontSize:'13px', fontWeight:700, color:c,
                    }}>{bg}</div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════
              STAT CARDS
          ══════════════════════════════════════════════ */}
          <section style={{ maxWidth:'960px', margin:'0 auto', padding:'0 24px 64px' }}>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(200px, 1fr))', gap:'14px' }}>
              {STATS.map((s, i) => (
                <div key={s.label} className="hero-stat fa" style={{
                  animationDelay:`${0.1 + i * 0.07}s`,
                  background: C.surface,
                  border:`1.5px solid ${C.border}`,
                  borderRadius:'16px', padding:'22px 20px',
                  boxShadow:'0 2px 12px rgba(185,28,28,0.05)',
                  display:'flex', alignItems:'center', gap:'14px',
                }}>
                  <div style={{
                    width:'44px', height:'44px', borderRadius:'12px', flexShrink:0,
                    background:s.bg, display:'flex', alignItems:'center',
                    justifyContent:'center', fontSize:'20px',
                  }}>{s.icon}</div>
                  <div>
                    <div style={{ fontFamily:serif, fontSize:'26px', fontWeight:600, color:s.color, lineHeight:1, marginBottom:'3px' }}>{s.value}</div>
                    <div style={{ fontSize:'12px', color:C.text4, fontWeight:500, lineHeight:1.3 }}>{s.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ══════════════════════════════════════════════
              LIVE MAP SECTION
          ══════════════════════════════════════════════ */}
          <section id="live-map" style={{ maxWidth:'1100px', margin:'0 auto', padding:'0 24px 72px' }}>

            {/* Section heading */}
            <div className="fa" style={{ animationDelay:'0.1s', marginBottom:'28px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'14px', marginBottom:'8px' }}>
                <div style={{
                  width:'42px', height:'42px', borderRadius:'12px',
                  background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'20px', boxShadow:'0 4px 14px rgba(185,28,28,0.25)',
                  flexShrink:0,
                }}>🗺️</div>
                <div>
                  <h2 style={{ fontFamily:serif, fontSize:'clamp(22px, 4vw, 30px)', fontWeight:600, color:C.text, letterSpacing:'-0.015em', lineHeight:1 }}>Live Donor Map</h2>
                  <p style={{ fontSize:'13px', color:C.text3, fontWeight:300, marginTop:'3px' }}>Real-time donor locations across India — click a pin to see details</p>
                </div>
              </div>

              {/* Legend */}
              <div style={{
                display:'flex', gap:'10px', flexWrap:'wrap', marginTop:'12px',
                padding:'12px 18px',
                background:C.surface, border:`1px solid ${C.border}`,
                borderRadius:'12px', width:'fit-content',
              }}>
                {[
                  { color:C.green, label:'Available now' },
                  { color:C.text4, label:'Unavailable'   },
                ].map(item => (
                  <div key={item.label} style={{ display:'flex', alignItems:'center', gap:'6px', fontSize:'12px', color:C.text3, fontWeight:500 }}>
                    <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:item.color, flexShrink:0 }}/>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Map card */}
            <div className="map-wrap fa" style={{
              animationDelay:'0.16s',
              background: C.surface,
              border:`1.5px solid ${C.border}`,
              borderRadius:'20px', overflow:'hidden',
              boxShadow:'0 4px 28px rgba(185,28,28,0.07)',
            }}>
              {/* Map header bar */}
              <div style={{
                padding:'14px 20px',
                borderBottom:`1px solid ${C.border}`,
                display:'flex', alignItems:'center', justifyContent:'space-between',
                background:`linear-gradient(135deg, #fff8f5, #ffffff)`,
              }}>
                <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                  <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:C.green, animation:'pulseRed 2s ease infinite' }}/>
                  <span style={{ fontSize:'12px', fontWeight:600, color:C.greenText || C.green }}>Live · Updates in real time</span>
                </div>
                <div style={{ fontSize:'11px', color:C.text4, fontWeight:500, letterSpacing:'0.04em' }}>
                  INDIA — All states
                </div>
              </div>

              {/* MapView embed */}
              <div style={{ padding:'16px', background:C.bgWarm }}>
                <div style={{
                  borderRadius:'14px', overflow:'hidden',
                  border:`1.5px solid ${C.border}`,
                  boxShadow:'0 2px 10px rgba(185,28,28,0.05)',
                }}>
                  <MapView />
                </div>
              </div>
            </div>
          </section>

          {/* ══════════════════════════════════════════════
              HOW IT WORKS
          ══════════════════════════════════════════════ */}
          <section style={{
            maxWidth:'960px', margin:'0 auto', padding:'0 24px 72px',
          }}>
            <div className="fa" style={{ animationDelay:'0.08s', textAlign:'center', marginBottom:'36px' }}>
              <div style={{
                display:'inline-block',
                background:C.redPale, border:`1px solid ${C.redBorder}`,
                borderRadius:'100px', padding:'4px 16px',
                fontSize:'11px', fontWeight:700, color:C.red,
                letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:'12px',
              }}>How it works</div>
              <h2 style={{ fontFamily:serif, fontSize:'clamp(22px, 4vw, 32px)', fontWeight:600, color:C.text, letterSpacing:'-0.015em' }}>
                Register a donor in{' '}
                <span style={{ color:C.red, fontStyle:'italic' }}>3 simple steps</span>
              </h2>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'16px' }}>
              {HOW_STEPS.map((step, i) => (
                <div key={step.step} className="how-card fa" style={{
                  animationDelay:`${0.12 + i * 0.08}s`,
                  background:C.surface, border:`1.5px solid ${C.border}`,
                  borderRadius:'18px', padding:'28px 24px',
                  boxShadow:'0 2px 12px rgba(185,28,28,0.05)',
                  position:'relative', overflow:'hidden',
                }}>
                  {/* Step number watermark */}
                  <div style={{
                    position:'absolute', top:'-4px', right:'16px',
                    fontFamily:serif, fontSize:'72px', fontWeight:600,
                    color: C.redMid, lineHeight:1, pointerEvents:'none',
                    userSelect:'none',
                  }}>{step.step}</div>

                  <div style={{
                    width:'48px', height:'48px', borderRadius:'13px',
                    background:`linear-gradient(135deg, #b91c1c18, #dc262612)`,
                    border:`1.5px solid ${C.redBorder}`,
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:'22px', marginBottom:'16px',
                    animation:'float 3s ease infinite',
                    animationDelay:`${i * 0.6}s`,
                  }}>{step.icon}</div>

                  <h3 style={{ fontFamily:serif, fontSize:'17px', fontWeight:600, color:C.text, marginBottom:'8px', letterSpacing:'-0.01em' }}>
                    {step.title}
                  </h3>
                  <p style={{ fontSize:'13px', color:C.text3, lineHeight:1.65, fontWeight:300 }}>
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ══════════════════════════════════════════════
              ADD DONOR SECTION
          ══════════════════════════════════════════════ */}
          <section id="add-donor" style={{ maxWidth:'1100px', margin:'0 auto', padding:'0 24px 80px' }}>

            <div className="fa" style={{ animationDelay:'0.08s', textAlign:'center', marginBottom:'32px' }}>
              <div style={{
                display:'inline-block',
                background:C.redPale, border:`1px solid ${C.redBorder}`,
                borderRadius:'100px', padding:'4px 16px',
                fontSize:'11px', fontWeight:700, color:C.red,
                letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:'12px',
              }}>Be a hero</div>
              <h2 style={{ fontFamily:serif, fontSize:'clamp(22px, 4vw, 32px)', fontWeight:600, color:C.text, letterSpacing:'-0.015em', marginBottom:'8px' }}>
                Register as a{' '}
                <span style={{ color:C.red, fontStyle:'italic' }}>blood donor</span>
              </h2>
              <p style={{ fontSize:'14px', color:C.text3, fontWeight:300, lineHeight:1.65, maxWidth:'440px', margin:'0 auto' }}>
                Takes under 2 minutes. Your listing goes live on the map immediately — helping someone who needs your blood group find you instantly.
              </p>
            </div>

            {/* AddDonor component wrapped in a styled card shell */}
            <div className="fa" style={{ animationDelay:'0.14s' }}>
              <AddDonor />
            </div>
          </section>

          {/* ══════════════════════════════════════════════
              FOOTER STRIP
          ══════════════════════════════════════════════ */}
          <footer style={{
            borderTop:`1.5px solid ${C.border}`,
            background:C.surface,
            padding:'28px 24px',
            textAlign:'center',
          }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:'10px', marginBottom:'8px' }}>
              <div style={{
                width:'28px', height:'28px', borderRadius:'8px',
                background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'14px', boxShadow:'0 2px 8px rgba(185,28,28,0.25)',
              }}>🩸</div>
              <span style={{ fontFamily:serif, fontSize:'16px', fontWeight:600, color:C.text }}>Blood Donor Finder</span>
            </div>
            <p style={{ fontSize:'12px', color:C.text4, fontWeight:300, lineHeight:1.6 }}>
              Connecting donors and recipients across India · Free · No login required
            </p>
            <div style={{ display:'flex', justifyContent:'center', gap:'20px', marginTop:'14px', flexWrap:'wrap' }}>
              {['Built with React + Node.js', 'Data stored securely', 'Open for all blood groups'].map(item => (
                <span key={item} style={{ fontSize:'11px', color:C.text4, fontWeight:500, display:'flex', alignItems:'center', gap:'5px' }}>
                  <span style={{ width:'4px', height:'4px', borderRadius:'50%', background:C.redBorder }}/>
                  {item}
                </span>
              ))}
            </div>
          </footer>

        </div>
      </div>
    </>
  );
};

export default Home;
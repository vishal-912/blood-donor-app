import React from "react";
import { useNavigate } from "react-router-dom";

// ── All styles inlined — no external CSS file needed ─────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  /* ── Blood drop float animation (KEPT EXACTLY) ── */
  @keyframes floatBlood {
    0%   { transform: translateY(100vh) rotate(0deg);  }
    100% { transform: translateY(-10vh) rotate(360deg); }
  }

  /* ── Other animations ── */
  @keyframes fadeUp   { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pulseRed { 0%,100%{box-shadow:0 0 0 0 rgba(185,28,28,0.4)} 60%{box-shadow:0 0 0 12px rgba(185,28,28,0)} }
  @keyframes shimmer  { 0%,100%{opacity:0.7} 50%{opacity:1} }

  body { margin:0; }

  /* Blood drop background */
  .blood-bg {
    position: fixed;
    top: 0; left: 0;
    width: 100%; height: 100%;
    pointer-events: none;
    overflow: hidden;
    z-index: 0;
  }

  .blood-bg span {
    position: absolute;
    font-size: 36px;
    animation: floatBlood 12s linear infinite;
    opacity: 0.09;
    filter: drop-shadow(0 2px 6px rgba(185,28,28,0.3));
  }

  .blood-bg span:nth-child(1) { left: 10%; animation-duration: 10s; animation-delay: 0s;   }
  .blood-bg span:nth-child(2) { left: 25%; animation-duration: 14s; animation-delay: 2s;   }
  .blood-bg span:nth-child(3) { left: 40%; animation-duration: 12s; animation-delay: 4s;   }
  .blood-bg span:nth-child(4) { left: 55%; animation-duration: 16s; animation-delay: 1s;   }
  .blood-bg span:nth-child(5) { left: 70%; animation-duration: 11s; animation-delay: 3s;   }
  .blood-bg span:nth-child(6) { left: 85%; animation-duration: 15s; animation-delay: 5s;   }
  .blood-bg span:nth-child(7) { left: 95%; animation-duration: 13s; animation-delay: 1.5s; }

  /* Card hover */
  .landing-card {
    transition: transform .22s ease, box-shadow .22s ease, border-color .22s ease;
    cursor: pointer;
  }
  .landing-card:hover {
    transform: translateY(-8px) scale(1.03);
    box-shadow: 0 24px 56px rgba(185,28,28,0.14) !important;
    border-color: #fca5a5 !important;
  }
  .landing-card:hover .card-icon-wrap {
    transform: scale(1.12);
    box-shadow: 0 8px 24px rgba(185,28,28,0.25);
  }

  .card-icon-wrap {
    transition: transform .22s ease, box-shadow .22s ease;
  }

  /* Fade up stagger */
  .fa0 { animation: fadeUp .5s  ease both; animation-delay: 0s;    }
  .fa1 { animation: fadeUp .5s  ease both; animation-delay: 0.08s; }
  .fa2 { animation: fadeUp .5s  ease both; animation-delay: 0.16s; }
  .fa3 { animation: fadeUp .5s  ease both; animation-delay: 0.24s; }
  .fa4 { animation: fadeUp .5s  ease both; animation-delay: 0.32s; }
`;

const C = {
  bg:        '#fdf6f0',
  surface:   '#ffffff',
  surface2:  '#fff8f5',
  border:    '#f0ddd8',
  border2:   '#e8c8c0',
  redBorder: '#fca5a5',
  text:      '#1c0a0a',
  text2:     '#5c3030',
  text3:     '#8c5a56',
  text4:     '#b08080',
  red:       '#b91c1c',
  redPale:   '#fff1f0',
  green:     '#16a34a',
  greenPale: '#f0fdf4',
  blue:      '#2563eb',
  bluePale:  '#eff6ff',
  amber:     '#d97706',
  amberPale: '#fffbeb',
};

const font  = '"Plus Jakarta Sans", system-ui, sans-serif';
const serif = '"Lora", Georgia, serif';

const CARDS = [
  {
    route:    '/add-donor',
    icon:     '🩸',
    iconBg:   `linear-gradient(135deg, #b91c1c, #dc2626)`,
    iconShadow: 'rgba(185,28,28,0.3)',
    accentBg: C.redPale,
    accentBorder: C.redBorder,
    accentColor: C.red,
    tag:      'Register',
    title:    'Add Donor',
    desc:     'Pin your location on the map and register as a blood donor in under 2 minutes.',
    cta:      'Register now →',
    ctaBg:    `linear-gradient(135deg, #b91c1c, #dc2626)`,
    ctaShadow:'rgba(185,28,28,0.28)',
  },
  {
    route:    '/home',
    icon:     '🔍',
    iconBg:   `linear-gradient(135deg, #16a34a, #22c55e)`,
    iconShadow: 'rgba(22,163,74,0.3)',
    accentBg: C.greenPale,
    accentBorder: '#86efac',
    accentColor: C.green,
    tag:      'Find',
    title:    'Need Blood',
    desc:     'Search the live map for verified donors near you — filter by blood group and location.',
    cta:      'Find donors →',
    ctaBg:    `linear-gradient(135deg, #16a34a, #22c55e)`,
    ctaShadow:'rgba(22,163,74,0.25)',
  },
  {
    route:    '/admin',
    icon:     '🔐',
    iconBg:   `linear-gradient(135deg, #2563eb, #3b82f6)`,
    iconShadow: 'rgba(37,99,235,0.3)',
    accentBg: C.bluePale,
    accentBorder: '#93c5fd',
    accentColor: C.blue,
    tag:      'Admin',
    title:    'Admin Panel',
    desc:     'Manage donor listings, toggle availability, and oversee the registry.',
    cta:      'Sign in →',
    ctaBg:    `linear-gradient(135deg, #2563eb, #3b82f6)`,
    ctaShadow:'rgba(37,99,235,0.25)',
  },
];

function LandingPage() {
  const navigate = useNavigate();

  return (
    <>
      <style>{GLOBAL_CSS}</style>

      <div style={{
        minHeight: '100vh',
        background: `linear-gradient(160deg, #fdf2ee 0%, #fef9f7 45%, #fdf0f0 100%)`,
        fontFamily: font,
        color: C.text,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 24px',
      }}>

        {/* ── Blood drop animation (KEPT EXACTLY) ── */}
        <div className="blood-bg">
          <span>🩸</span>
          <span>🩸</span>
          <span>🩸</span>
          <span>🩸</span>
          <span>🩸</span>
          <span>🩸</span>
          <span>🩸</span>
        </div>

        {/* ── Soft glow blobs behind content ── */}
        <div style={{ position:'fixed', top:'-10%', right:'-8%', width:'480px', height:'480px', background:'radial-gradient(circle, rgba(185,28,28,0.06) 0%, transparent 65%)', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', bottom:'-12%', left:'-8%', width:'380px', height:'380px', background:'radial-gradient(circle, rgba(185,28,28,0.04) 0%, transparent 65%)', pointerEvents:'none', zIndex:0 }}/>

        {/* ── All page content ── */}
        <div style={{ position:'relative', zIndex:1, width:'100%', maxWidth:'1000px', display:'flex', flexDirection:'column', alignItems:'center' }}>

          {/* ── HERO HEADER ── */}
          <div className="fa0" style={{ textAlign:'center', marginBottom:'56px' }}>

            {/* Brand pill */}
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'8px',
              background: C.redPale, border:`1px solid ${C.redBorder}`,
              borderRadius:'100px', padding:'6px 20px 6px 12px',
              fontSize:'12px', fontWeight:600, color: C.red,
              letterSpacing:'0.06em', textTransform:'uppercase',
              marginBottom:'22px',
            }}>
              <span style={{ width:'7px', height:'7px', borderRadius:'50%', background:C.red, animation:'pulseRed 2s ease infinite' }}/>
              Blood Donor Finder · India
            </div>

            {/* Headline */}
            <h1 style={{
              fontFamily: serif,
              fontSize: 'clamp(34px, 6vw, 58px)',
              fontWeight: 600,
              color: C.text,
              lineHeight: 1.08,
              letterSpacing: '-0.025em',
              marginBottom: '16px',
            }}>
              Save a life with{' '}
              <span style={{ color:C.red, fontStyle:'italic' }}>one donation</span>
            </h1>

            {/* Sub */}
            <p style={{
              fontSize: '16px',
              color: C.text3,
              fontWeight: 300,
              lineHeight: 1.7,
              maxWidth: '480px',
              margin: '0 auto',
            }}>
              India's crowd-sourced blood donor map. Register as a donor, find someone nearby, or manage the registry — all in one place.
            </p>
          </div>

          {/* ── 3 CARDS ── */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '20px',
            width: '100%',
            marginBottom: '48px',
          }}>
            {CARDS.map((card, i) => (
              <div
                key={card.route}
                className={`landing-card fa${i + 1}`}
                onClick={() => navigate(card.route)}
                style={{
                  background: C.surface,
                  border: `1.5px solid ${C.border}`,
                  borderRadius: '20px',
                  padding: '32px 28px',
                  boxShadow: '0 4px 20px rgba(185,28,28,0.06)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: '0',
                }}
              >
                {/* Tag */}
                <div style={{
                  display:'inline-block',
                  background: card.accentBg,
                  border:`1px solid ${card.accentBorder}`,
                  borderRadius:'100px', padding:'3px 12px',
                  fontSize:'10px', fontWeight:700, color:card.accentColor,
                  letterSpacing:'0.08em', textTransform:'uppercase',
                  marginBottom:'20px',
                }}>{card.tag}</div>

                {/* Icon */}
                <div className="card-icon-wrap" style={{
                  width:'56px', height:'56px', borderRadius:'16px',
                  background: card.iconBg,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'26px',
                  boxShadow: `0 6px 20px ${card.iconShadow}`,
                  marginBottom:'20px',
                }}>{card.icon}</div>

                {/* Title */}
                <h2 style={{
                  fontFamily: serif,
                  fontSize: '22px',
                  fontWeight: 600,
                  color: C.text,
                  letterSpacing: '-0.015em',
                  marginBottom: '10px',
                  lineHeight: 1.2,
                }}>{card.title}</h2>

                {/* Description */}
                <p style={{
                  fontSize: '13px',
                  color: C.text3,
                  fontWeight: 300,
                  lineHeight: 1.65,
                  marginBottom: '24px',
                  flex: 1,
                }}>{card.desc}</p>

                {/* Divider */}
                <div style={{ width:'100%', height:'1px', background:C.border, marginBottom:'20px' }}/>

                {/* CTA */}
                <div style={{
                  width:'100%',
                  background: card.ctaBg,
                  color:'#fff',
                  borderRadius:'12px', padding:'12px 18px',
                  fontSize:'13px', fontWeight:700,
                  textAlign:'center', letterSpacing:'0.01em',
                  boxShadow:`0 4px 16px ${card.ctaShadow}`,
                  fontFamily:font,
                }}>{card.cta}</div>
              </div>
            ))}
          </div>

          {/* ── BOTTOM INFO STRIP ── */}
          <div className="fa4" style={{
            display:'flex', alignItems:'center', gap:'24px',
            flexWrap:'wrap', justifyContent:'center',
            padding:'16px 24px',
            background:C.surface, border:`1px solid ${C.border}`,
            borderRadius:'100px',
            boxShadow:'0 2px 8px rgba(185,28,28,0.04)',
          }}>
            {[
              { icon:'💉', text:'1 donation saves 3 lives' },
              { icon:'📍', text:'Town-level precision' },
              { icon:'⚡', text:'Live map · Always free' },
            ].map(item => (
              <div key={item.text} style={{ display:'flex', alignItems:'center', gap:'7px', fontSize:'12px', color:C.text3, fontWeight:500 }}>
                <span style={{ fontSize:'14px' }}>{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}

export default LandingPage;
import React, { useState } from 'react';
import axios from 'axios';
import AddDonorMap from './AddDonorMap';

// ── Global CSS ────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes fadeUp   { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeIn   { from{opacity:0} to{opacity:1} }
  @keyframes spin     { to{transform:rotate(360deg)} }
  @keyframes pulseRed { 0%,100%{box-shadow:0 0 0 0 rgba(185,28,28,0.35)} 60%{box-shadow:0 0 0 9px rgba(185,28,28,0)} }
  @keyframes bounce   { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
  @keyframes slideIn  { from{opacity:0;transform:translateX(12px)} to{opacity:1;transform:translateX(0)} }
  @keyframes glow     { 0%,100%{box-shadow:0 0 0 0 rgba(185,28,28,0.2)} 50%{box-shadow:0 0 24px 4px rgba(185,28,28,0.12)} }

  .fa  { animation: fadeUp  0.45s ease both; }
  .si  { animation: slideIn 0.35s ease both; }

  ::-webkit-scrollbar       { width: 5px; }
  ::-webkit-scrollbar-track { background: #fdf6f0; }
  ::-webkit-scrollbar-thumb { background: #e8c8c0; border-radius: 3px; }

  input:-webkit-autofill {
    -webkit-box-shadow: 0 0 0 40px #fff8f5 inset !important;
    -webkit-text-fill-color: #1c0a0a !important;
  }

  .field-inp         { transition: border-color .2s, box-shadow .2s, background .2s; }
  .field-inp:focus   { border-color: #b91c1c !important; box-shadow: 0 0 0 3px rgba(185,28,28,0.09) !important; background: #fff !important; outline: none; }
  .field-inp:disabled{ opacity: 0.55; cursor: not-allowed; }

  .field-sel         { transition: border-color .2s, box-shadow .2s; }
  .field-sel:focus   { border-color: #b91c1c !important; box-shadow: 0 0 0 3px rgba(185,28,28,0.09) !important; outline: none; }
  .field-sel:disabled{ opacity: 0.55; cursor: not-allowed; }

  .bg-chip           { transition: all .15s; cursor: pointer; border: none; }
  .bg-chip:hover     { background: #fee2e2 !important; color: #b91c1c !important; }
  .bg-chip.sel       { background: #b91c1c !important; color: #fff !important; box-shadow: 0 4px 12px rgba(185,28,28,0.25) !important; }

  .submit-btn        { transition: all .2s; cursor: pointer; }
  .submit-btn:hover:not(:disabled) { background: #991b1b !important; transform: translateY(-1px); box-shadow: 0 8px 28px rgba(185,28,28,0.35) !important; }
  .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none !important; }

  .map-section       { transition: box-shadow .2s; }
  .map-section:hover { box-shadow: 0 12px 40px rgba(185,28,28,0.1) !important; }
`;

// ── Design tokens — matches AdminDashboard ────────────────────────────────
const C = {
  bg:          '#fdf6f0',
  bgWarm:      '#fef9f7',
  surface:     '#ffffff',
  surface2:    '#fff8f5',
  surface3:    '#fff3ef',
  border:      '#f0ddd8',
  border2:     '#e8c8c0',
  border3:     '#ddb5ac',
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
  greenText:   '#15803d',
  amber:       '#d97706',
  amberPale:   '#fffbeb',
  amberBorder: '#fcd34d',
  blue:        '#2563eb',
  bluePale:    '#eff6ff',
};

const font  = '"Plus Jakarta Sans", system-ui, sans-serif';
const serif = '"Lora", Georgia, serif';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const BLOOD_COLORS = {
  'A+':'#b91c1c','A-':'#9f1239','B+':'#7c3aed','B-':'#6d28d9',
  'AB+':'#0369a1','AB-':'#075985','O+':'#15803d','O-':'#166534',
};

// ── Step indicator ────────────────────────────────────────────────────────
function StepDot({ num, label, active, done }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
      <div style={{
        width:'30px', height:'30px', borderRadius:'50%', flexShrink:0,
        display:'flex', alignItems:'center', justifyContent:'center',
        fontSize:'12px', fontWeight:700,
        background: done ? C.green : active ? C.red : C.surface2,
        color:       done ? '#fff'  : active ? '#fff' : C.text4,
        border: `2px solid ${done ? C.green : active ? C.red : C.border2}`,
        boxShadow: active ? '0 4px 12px rgba(185,28,28,0.2)' : 'none',
        transition: 'all .3s',
      }}>
        {done ? '✓' : num}
      </div>
      <span style={{
        fontSize:'12px', fontWeight:600,
        color: active ? C.red : done ? C.green : C.text4,
        transition:'color .3s',
      }}>{label}</span>
    </div>
  );
}

// ── Field wrapper ─────────────────────────────────────────────────────────
function Field({ label, icon, required, children }) {
  return (
    <div>
      <label style={{
        display:'flex', alignItems:'center', gap:'6px',
        fontSize:'11px', fontWeight:700,
        letterSpacing:'0.08em', textTransform:'uppercase',
        color:C.text3, marginBottom:'8px',
      }}>
        <span>{icon}</span>{label}
        {required && <span style={{ color:C.red, marginLeft:'2px' }}>*</span>}
      </label>
      {children}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────
const AddDonor = () => {
  const [formData, setFormData]     = useState({ name:'', bloodGroup:'', phone:'', email:'' });
  const [mapLocation, setMapLocation] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage]       = useState({ text:'', type:'' });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleMapSelect = (location) => {
    if (location) {
      setMapLocation(location);
      setFormData(prev => ({
        ...prev,
        city:     location.city     || 'Unknown',
        state:    location.state    || 'Unknown',
        district: location.district || 'Unknown',
      }));
    } else {
      setMapLocation(null);
    }
  };

  const handleBloodChip = (bg) => {
    setFormData(prev => ({ ...prev, bloodGroup: prev.bloodGroup === bg ? '' : bg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage({ text:'', type:'' });

    if (!formData.name || !formData.bloodGroup || !formData.phone || !mapLocation) {
      setMessage({ text:'Please fill all required fields and select a location on the map.', type:'error' });
      setSubmitting(false);
      return;
    }

    const submitData = {
      name:       formData.name,
      bloodGroup: formData.bloodGroup,
      phone:      formData.phone,
      email:      formData.email || '',
      city:       mapLocation.city     || 'Unknown',
      state:      mapLocation.state    || 'Unknown',
      district:   mapLocation.district || 'Unknown',
      country:    'India',
      location: {
        type: 'Point',
        coordinates: [mapLocation.lng, mapLocation.lat],
      },
    };

    try {
      await axios.post('http://localhost:5000/api/donors', submitData);
      setMessage({ text: `Donor registered successfully in ${mapLocation.city || 'your area'}!`, type:'success' });
      setFormData({ name:'', bloodGroup:'', phone:'', email:'' });
      setMapLocation(null);
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Server error. Please try again.', type:'error' });
    } finally {
      setSubmitting(false);
    }

    setTimeout(() => setMessage({ text:'', type:'' }), 6000);
  };

  // step logic
  const step1Done = !!mapLocation;
  const step2Done = !!(formData.name && formData.bloodGroup && formData.phone);
  const canSubmit = step1Done && step2Done && !submitting;

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{
        minHeight:'100vh',
        background:`linear-gradient(160deg, #fdf2ee 0%, #fef9f7 50%, #fdf0f0 100%)`,
        fontFamily:font, color:C.text,
        padding:'40px 24px 80px',
        position:'relative', overflow:'hidden',
      }}>
        {/* decorative bg circles */}
        <div style={{ position:'fixed', top:'-8%', right:'-6%', width:'420px', height:'420px', background:'radial-gradient(circle, rgba(185,28,28,0.06) 0%, transparent 65%)', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', bottom:'-10%', left:'-5%', width:'320px', height:'320px', background:'radial-gradient(circle, rgba(185,28,28,0.04) 0%, transparent 65%)', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', top:'40%', left:'2%', width:'100px', height:'100px', border:`1.5px solid rgba(185,28,28,0.08)`, borderRadius:'50%', pointerEvents:'none', zIndex:0 }}/>
        <div style={{ position:'fixed', top:'20%', right:'4%', width:'60px', height:'60px', border:`1.5px solid rgba(185,28,28,0.07)`, borderRadius:'50%', pointerEvents:'none', zIndex:0 }}/>

        <div style={{ position:'relative', zIndex:1, maxWidth:'820px', margin:'0 auto' }}>

          {/* ── PAGE HEADER ── */}
          <div className="fa" style={{ textAlign:'center', marginBottom:'40px' }}>
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'8px',
              background:C.redPale, border:`1px solid ${C.redBorder}`,
              borderRadius:'100px', padding:'5px 18px 5px 10px',
              fontSize:'12px', fontWeight:600, color:C.red,
              letterSpacing:'0.05em', textTransform:'uppercase',
              marginBottom:'18px',
            }}>
              <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:C.red, animation:'pulseRed 2s ease infinite' }}/>
              Blood Donor Finder
            </div>

            <h1 style={{
              fontFamily:serif, fontSize:'clamp(28px, 5vw, 44px)',
              fontWeight:600, color:C.text,
              letterSpacing:'-0.02em', lineHeight:1.1,
              marginBottom:'12px',
            }}>
              Register a{' '}
              <span style={{ color:C.red, fontStyle:'italic' }}>Blood Donor</span>
            </h1>

            <p style={{ fontSize:'14px', color:C.text3, fontWeight:300, lineHeight:1.65, maxWidth:'440px', margin:'0 auto' }}>
              Every donor could save up to 3 lives. Fill in the details below and pin the location on the map to complete registration.
            </p>

            {/* Step indicators */}
            <div style={{
              display:'inline-flex', alignItems:'center', gap:'10px',
              marginTop:'24px',
              background:C.surface, border:`1.5px solid ${C.border}`,
              borderRadius:'100px', padding:'10px 20px',
              boxShadow:'0 2px 12px rgba(185,28,28,0.06)',
            }}>
              <StepDot num={1} label="Pin Location" active={!step1Done} done={step1Done} />
              <div style={{ width:'28px', height:'1.5px', background:step1Done ? C.green : C.border2, borderRadius:'2px', transition:'background .3s' }}/>
              <StepDot num={2} label="Fill Details" active={step1Done && !step2Done} done={step2Done} />
              <div style={{ width:'28px', height:'1.5px', background:step2Done ? C.green : C.border2, borderRadius:'2px', transition:'background .3s' }}/>
              <StepDot num={3} label="Submit" active={canSubmit} done={false} />
            </div>
          </div>

          {/* ── TOAST MESSAGE ── */}
          {message.text && (
            <div className="si fa" style={{
              marginBottom:'24px',
              padding:'16px 20px',
              borderRadius:'14px',
              display:'flex', alignItems:'flex-start', gap:'12px',
              background:   message.type === 'success' ? C.greenPale  : C.redPale,
              border:`1.5px solid ${message.type === 'success' ? C.greenBorder : C.redBorder}`,
              color:        message.type === 'success' ? C.greenText   : C.red,
              boxShadow:`0 4px 20px ${message.type === 'success' ? 'rgba(22,163,74,0.1)' : 'rgba(185,28,28,0.1)'}`,
            }}>
              <span style={{ fontSize:'18px', flexShrink:0, marginTop:'1px' }}>
                {message.type === 'success' ? '✓' : '!'}
              </span>
              <div>
                <div style={{ fontWeight:600, fontSize:'14px', marginBottom:'2px' }}>
                  {message.type === 'success' ? 'Donor registered successfully!' : 'Something went wrong'}
                </div>
                <div style={{ fontSize:'13px', opacity:0.8 }}>{message.text}</div>
              </div>
            </div>
          )}

          {/* ── MAP SECTION ── */}
          <div className="fa map-section" style={{
            animationDelay:'0.07s',
            background:C.surface,
            border:`1.5px solid ${C.border}`,
            borderRadius:'20px',
            overflow:'hidden',
            marginBottom:'20px',
            boxShadow:'0 4px 24px rgba(185,28,28,0.06)',
            transition:'box-shadow .2s',
          }}>
            {/* Map card header */}
            <div style={{
              padding:'18px 24px',
              borderBottom:`1px solid ${C.border}`,
              display:'flex', alignItems:'center', justifyContent:'space-between',
              background:`linear-gradient(135deg, #fff8f5, #ffffff)`,
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                <div style={{
                  width:'36px', height:'36px', borderRadius:'10px',
                  background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'17px', boxShadow:'0 4px 12px rgba(185,28,28,0.25)',
                }}>📍</div>
                <div>
                  <div style={{ fontFamily:serif, fontSize:'16px', fontWeight:600, color:C.text }}>Pin Donor Location</div>
                  <div style={{ fontSize:'11px', color:C.text4, marginTop:'1px' }}>Click anywhere on the map to select the donor's location</div>
                </div>
              </div>
              <div style={{
                display:'flex', alignItems:'center', gap:'6px',
                background: step1Done ? C.greenPale : C.amberPale,
                border:`1px solid ${step1Done ? C.greenBorder : C.amberBorder}`,
                borderRadius:'100px', padding:'4px 12px',
                fontSize:'11px', fontWeight:600,
                color: step1Done ? C.green : C.amber,
              }}>
                <span style={{ width:'5px', height:'5px', borderRadius:'50%', background: step1Done ? C.green : C.amber }}/>
                {step1Done ? 'Location confirmed' : 'No location selected'}
              </div>
            </div>

            {/* Map embed */}
            <div style={{ padding:'20px', background:C.bgWarm }}>
              <div style={{
                borderRadius:'14px', overflow:'hidden',
                border:`1.5px solid ${C.border}`,
                boxShadow:'0 2px 12px rgba(185,28,28,0.05)',
              }}>
                <AddDonorMap onLocationSelect={handleMapSelect} />
              </div>
            </div>

            {/* Location result */}
            {mapLocation ? (
              <div className="si" style={{
                margin:'0 20px 20px',
                padding:'16px 20px',
                borderRadius:'14px',
                background:C.greenPale,
                border:`1.5px solid ${C.greenBorder}`,
                display:'flex', alignItems:'center', gap:'14px',
              }}>
                <div style={{
                  width:'42px', height:'42px', borderRadius:'11px', flexShrink:0,
                  background:`linear-gradient(135deg, #16a34a, #22c55e)`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'20px', boxShadow:'0 4px 12px rgba(22,163,74,0.25)',
                }}>✓</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:serif, fontSize:'16px', fontWeight:600, color:C.greenText, marginBottom:'3px' }}>
                    {mapLocation.city}{mapLocation.state ? `, ${mapLocation.state}` : ''}
                  </div>
                  <div style={{ fontSize:'12px', color:'#4ade80', display:'flex', gap:'14px', flexWrap:'wrap' }}>
                    {mapLocation.district && <span>🏢 {mapLocation.district}</span>}
                    {mapLocation.postal   && <span>📮 {mapLocation.postal}</span>}
                    {mapLocation.lat      && <span style={{ fontFamily:'monospace' }}>({mapLocation.lat?.toFixed(4)}, {mapLocation.lng?.toFixed(4)})</span>}
                  </div>
                </div>
                <button onClick={() => setMapLocation(null)} style={{
                  background:'transparent', border:`1px solid ${C.greenBorder}`,
                  borderRadius:'8px', padding:'5px 12px',
                  fontSize:'11px', fontWeight:600, color:C.greenText,
                  cursor:'pointer', fontFamily:font, transition:'all .14s',
                }}>Change</button>
              </div>
            ) : (
              <div style={{
                margin:'0 20px 20px',
                padding:'14px 20px',
                borderRadius:'14px',
                background:C.amberPale,
                border:`1px solid ${C.amberBorder}`,
                display:'flex', alignItems:'center', gap:'12px',
              }}>
                <span style={{ fontSize:'20px', animation:'bounce 1.8s ease infinite' }}>🎯</span>
                <div style={{ fontSize:'13px', color:C.amber, fontWeight:500 }}>
                  Click anywhere on the map above to drop a pin and confirm the location.
                </div>
              </div>
            )}
          </div>

          {/* ── DONOR DETAILS FORM ── */}
          <div className="fa" style={{
            animationDelay:'0.14s',
            background:C.surface,
            border:`1.5px solid ${C.border}`,
            borderRadius:'20px',
            overflow:'hidden',
            boxShadow:'0 4px 24px rgba(185,28,28,0.06)',
          }}>
            {/* Form header */}
            <div style={{
              padding:'18px 24px',
              borderBottom:`1px solid ${C.border}`,
              display:'flex', alignItems:'center', gap:'10px',
              background:`linear-gradient(135deg, #fff8f5, #ffffff)`,
            }}>
              <div style={{
                width:'36px', height:'36px', borderRadius:'10px',
                background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'17px', boxShadow:'0 4px 12px rgba(185,28,28,0.25)',
              }}>🩸</div>
              <div>
                <div style={{ fontFamily:serif, fontSize:'16px', fontWeight:600, color:C.text }}>Donor Details</div>
                <div style={{ fontSize:'11px', color:C.text4, marginTop:'1px' }}>Fill in the donor's personal information</div>
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ padding:'24px' }}>

              {/* Blood group chips */}
              <div style={{ marginBottom:'24px' }}>
                <label style={{
                  display:'flex', alignItems:'center', gap:'6px',
                  fontSize:'11px', fontWeight:700,
                  letterSpacing:'0.08em', textTransform:'uppercase',
                  color:C.text3, marginBottom:'10px',
                }}>
                  <span>🩸</span> Blood Group <span style={{ color:C.red }}>*</span>
                </label>
                <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                  {BLOOD_GROUPS.map(bg => {
                    const c = BLOOD_COLORS[bg] || C.red;
                    const sel = formData.bloodGroup === bg;
                    return (
                      <button key={bg} type="button" className={`bg-chip${sel ? ' sel' : ''}`}
                        onClick={() => handleBloodChip(bg)} disabled={submitting}
                        style={{
                          padding:'8px 18px', borderRadius:'100px',
                          fontSize:'13px', fontWeight:700, fontFamily:font,
                          background: sel ? c : C.surface2,
                          color: sel ? '#fff' : c,
                          border:`1.5px solid ${sel ? c : C.border2}`,
                          boxShadow: sel ? `0 4px 12px ${c}33` : 'none',
                          cursor:'pointer', transition:'all .15s',
                        }}>
                        {bg}
                      </button>
                    );
                  })}
                </div>
                {formData.bloodGroup && (
                  <div className="si" style={{
                    marginTop:'10px', fontSize:'12px', color:BLOOD_COLORS[formData.bloodGroup] || C.red,
                    fontWeight:600, display:'flex', alignItems:'center', gap:'5px',
                  }}>
                    <span>✓</span> {formData.bloodGroup} selected
                  </div>
                )}
              </div>

              {/* Fields grid */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'18px', marginBottom:'24px' }}>

                <Field label="Full Name" icon="👤" required>
                  <input className="field-inp" name="name" type="text"
                    value={formData.name} onChange={handleChange}
                    required disabled={submitting}
                    placeholder="e.g. Rahul Sharma"
                    style={{
                      width:'100%', background:C.surface2,
                      border:`1.5px solid ${C.border2}`, borderRadius:'11px',
                      padding:'12px 15px', fontSize:'14px', color:C.text,
                      fontFamily:font, fontWeight:400,
                    }}/>
                </Field>

                <Field label="Phone Number" icon="📞" required>
                  <input className="field-inp" name="phone" type="tel"
                    value={formData.phone} onChange={handleChange}
                    required disabled={submitting}
                    placeholder="9876543210" maxLength={10}
                    style={{
                      width:'100%', background:C.surface2,
                      border:`1.5px solid ${C.border2}`, borderRadius:'11px',
                      padding:'12px 15px', fontSize:'14px', color:C.text,
                      fontFamily:font,
                    }}/>
                </Field>

                <Field label="Email Address" icon="✉️">
                  <input className="field-inp" name="email" type="email"
                    value={formData.email} onChange={handleChange}
                    disabled={submitting}
                    placeholder="rahul@example.com"
                    style={{
                      width:'100%', background:C.surface2,
                      border:`1.5px solid ${C.border2}`, borderRadius:'11px',
                      padding:'12px 15px', fontSize:'14px', color:C.text,
                      fontFamily:font,
                    }}/>
                </Field>

                {/* Location read-only summary */}
                <Field label="Selected Location" icon="📍" required>
                  <div style={{
                    width:'100%', background: mapLocation ? C.greenPale : C.surface3,
                    border:`1.5px solid ${mapLocation ? C.greenBorder : C.border}`,
                    borderRadius:'11px', padding:'12px 15px',
                    fontSize:'14px',
                    color: mapLocation ? C.greenText : C.text4,
                    fontFamily:font, fontWeight: mapLocation ? 500 : 300,
                    minHeight:'46px', display:'flex', alignItems:'center',
                  }}>
                    {mapLocation
                      ? `📍 ${mapLocation.city}${mapLocation.state ? `, ${mapLocation.state}` : ''}`
                      : 'Pin location on map above first'
                    }
                  </div>
                </Field>

              </div>

              {/* Divider */}
              <div style={{ height:'1px', background:C.border, margin:'4px 0 24px' }}/>

              {/* Submit */}
              <button type="submit" disabled={!canSubmit} className="submit-btn" style={{
                width:'100%',
                background: canSubmit
                  ? `linear-gradient(135deg, #b91c1c, #dc2626)`
                  : C.surface3,
                color: canSubmit ? '#fff' : C.text4,
                border: `1.5px solid ${canSubmit ? 'transparent' : C.border}`,
                borderRadius:'14px', padding:'16px 24px',
                fontFamily:font, fontSize:'15px', fontWeight:700,
                display:'flex', alignItems:'center', justifyContent:'center', gap:'10px',
                boxShadow: canSubmit ? '0 4px 20px rgba(185,28,28,0.28)' : 'none',
                transition:'all .2s',
                letterSpacing:'0.01em',
              }}>
                {submitting ? (
                  <>
                    <div style={{ width:'18px', height:'18px', border:'2.5px solid rgba(255,255,255,0.3)', borderTopColor:'#fff', borderRadius:'50%', animation:'spin .7s linear infinite' }}/>
                    Registering donor...
                  </>
                ) : canSubmit ? (
                  <>🩸 Register Donor in {mapLocation?.city || 'Selected Area'}</>
                ) : (
                  <>Complete steps 1 & 2 to register</>
                )}
              </button>

              {/* Helper text below button */}
              {!canSubmit && !submitting && (
                <div style={{ marginTop:'12px', display:'flex', gap:'16px', justifyContent:'center', flexWrap:'wrap' }}>
                  {!step1Done && (
                    <span style={{ fontSize:'12px', color:C.amber, fontWeight:500, display:'flex', alignItems:'center', gap:'4px' }}>
                      <span>○</span> Pin location on map
                    </span>
                  )}
                  {!formData.name && (
                    <span style={{ fontSize:'12px', color:C.text4, fontWeight:500, display:'flex', alignItems:'center', gap:'4px' }}>
                      <span>○</span> Enter donor name
                    </span>
                  )}
                  {!formData.bloodGroup && (
                    <span style={{ fontSize:'12px', color:C.text4, fontWeight:500, display:'flex', alignItems:'center', gap:'4px' }}>
                      <span>○</span> Select blood group
                    </span>
                  )}
                  {!formData.phone && (
                    <span style={{ fontSize:'12px', color:C.text4, fontWeight:500, display:'flex', alignItems:'center', gap:'4px' }}>
                      <span>○</span> Enter phone number
                    </span>
                  )}
                </div>
              )}
            </form>
          </div>

          {/* ── INFO STRIP ── */}
          <div className="fa" style={{
            animationDelay:'0.22s',
            marginTop:'20px',
            padding:'16px 22px',
            background:C.surface,
            border:`1.5px solid ${C.border}`,
            borderRadius:'14px',
            display:'flex', gap:'24px', flexWrap:'wrap',
            boxShadow:'0 2px 8px rgba(185,28,28,0.04)',
          }}>
            {[
              { icon:'💉', text:'1 donation can save up to 3 lives' },
              { icon:'🔒', text:'Donor info is securely stored' },
              { icon:'📱', text:'Searchers can contact directly' },
            ].map(item => (
              <div key={item.text} style={{ display:'flex', alignItems:'center', gap:'8px', fontSize:'12px', color:C.text3, fontWeight:400 }}>
                <span style={{ fontSize:'15px' }}>{item.icon}</span>
                {item.text}
              </div>
            ))}
          </div>

        </div>
      </div>
    </>
  );
};

export default AddDonor;
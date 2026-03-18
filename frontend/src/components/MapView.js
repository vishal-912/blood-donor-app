import React, { useState, useEffect, useCallback } from 'react';
import { LoadScript, GoogleMap, MarkerF, InfoWindow } from '@react-google-maps/api';
import axios from 'axios';

// ── Global CSS ────────────────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,500;0,600;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes fadeUp  { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
  @keyframes spin    { to{transform:rotate(360deg)} }
  @keyframes pulseRed{ 0%,100%{box-shadow:0 0 0 0 rgba(185,28,28,0.35)} 60%{box-shadow:0 0 0 9px rgba(185,28,28,0)} }
  @keyframes pulseGreen{ 0%,100%{box-shadow:0 0 0 0 rgba(22,163,74,0.35)} 60%{box-shadow:0 0 0 8px rgba(22,163,74,0)} }
  @keyframes slideIn { from{opacity:0;transform:translateX(12px)} to{opacity:1;transform:translateX(0)} }

  .fa  { animation: fadeUp  0.45s ease both; }
  .si  { animation: slideIn 0.3s  ease both; }

  ::-webkit-scrollbar       { width: 5px; }
  ::-webkit-scrollbar-track { background: #fdf6f0; }
  ::-webkit-scrollbar-thumb { background: #e8c8c0; border-radius: 3px; }

  .ctrl-btn        { transition: all .15s; cursor: pointer; }
  .ctrl-btn:hover  { transform: translateY(-1px); }

  .donor-row         { transition: all .15s; cursor: pointer; }
  .donor-row:hover   { background: #fff1f0 !important; border-color: #fca5a5 !important; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(185,28,28,0.1) !important; }

  .call-btn          { transition: all .15s; }
  .call-btn:hover    { background: #15803d !important; transform: scale(1.03); box-shadow: 0 6px 18px rgba(22,163,74,0.3) !important; }

  .radius-sel:focus  { border-color: #b91c1c !important; outline: none; }

  .info-call         { transition: all .15s; }
  .info-call:hover   { background: #15803d !important; }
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
  blueBorder:  '#93c5fd',
};

const font  = '"Plus Jakarta Sans", system-ui, sans-serif';
const serif = '"Lora", Georgia, serif';

const BLOOD_COLORS = {
  'A+':'#b91c1c','A-':'#9f1239','B+':'#7c3aed','B-':'#6d28d9',
  'AB+':'#0369a1','AB-':'#075985','O+':'#15803d','O-':'#166534',
};

const MAP_STYLE = { width:'100%', height:'520px' };

// ── MapView Component ─────────────────────────────────────────────────────
const MapView = () => {
  const [center, setCenter]               = useState({ lat:20.5937, lng:78.9629 });
  const [donors, setDonors]               = useState([]);
  const [displayDonors, setDisplayDonors] = useState([]);
  const [selectedDonor, setSelectedDonor] = useState(null);
  const [userLocation, setUserLocation]   = useState(null);
  const [dataLoading, setDataLoading]     = useState(true);
  const [mapReady, setMapReady]           = useState(false);
  const [radius, setRadius]               = useState(25);
  const [showNearbyOnly, setShowNearbyOnly] = useState(false);

  const API_BASE = 'http://localhost:5000/api';

  // ── GPS ────────────────────────────────────────────────────────────────
  const getUserLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const gps = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(gps);
        setCenter(gps);
      },
      () => {},
      { enableHighAccuracy:true, timeout:10000, maximumAge:60000 }
    );
  };

  // ── Fetch ──────────────────────────────────────────────────────────────
  const fetchDonors = async () => {
    setDataLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/donors`);
      const all = Array.isArray(res.data) ? res.data : res.data.donors || [];
      const valid = all.filter(d => {
        const c = d.location?.coordinates;
        return c && c[0] > 68 && c[0] < 98 && c[1] > 6 && c[1] < 38;
      });
      setDonors(valid);
      if (userLocation && showNearbyOnly) filterNearbyDonors(valid);
      else setDisplayDonors(valid);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setDataLoading(false);
    }
  };

  // ── Distance ───────────────────────────────────────────────────────────
  const calculateDistance = (pos1, coords) => {
    const R = 6371;
    const dLat = (coords[1] - pos1.lat) * Math.PI / 180;
    const dLng = (coords[0] - pos1.lng) * Math.PI / 180;
    const a = Math.sin(dLat/2)**2 +
              Math.cos(pos1.lat*Math.PI/180) *
              Math.cos(coords[1]*Math.PI/180) *
              Math.sin(dLng/2)**2;
    return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))).toFixed(1);
  };

  // ── Filter nearby ──────────────────────────────────────────────────────
  const filterNearbyDonors = (all) => {
    if (!userLocation) return;
    const nearby = all
      .filter(d => parseFloat(calculateDistance(userLocation, d.location.coordinates)) <= radius)
      .map(d => ({ ...d, distance: calculateDistance(userLocation, d.location.coordinates) }))
      .sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));
    setDisplayDonors(nearby);
  };

  // ── Marker icons ───────────────────────────────────────────────────────
  const getMarkerIcon = useCallback((color = 'red') => ({
    url: `https://maps.google.com/mapfiles/ms/icons/${color}-dot.png`,
    scaledSize: mapReady ? { width:44, height:44 } : undefined,
  }), [mapReady]);

  useEffect(() => { getUserLocation(); }, []);
  useEffect(() => { fetchDonors(); }, []);
  useEffect(() => {
    if (donors.length > 0) {
      if (showNearbyOnly && userLocation) filterNearbyDonors(donors);
      else setDisplayDonors(donors);
    }
  }, [showNearbyOnly, radius, userLocation]);

  const availableCount = displayDonors.filter(d => d.available !== false).length;

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{ fontFamily:font, color:C.text }}>

        {/* ── CONTROLS BAR ── */}
        <div className="fa" style={{
          background:C.surface, border:`1.5px solid ${C.border}`,
          borderRadius:'16px', padding:'18px 22px', marginBottom:'16px',
          boxShadow:'0 2px 12px rgba(185,28,28,0.05)',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          flexWrap:'wrap', gap:'14px',
        }}>
          {/* Left — status pills */}
          <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap' }}>
            {/* GPS status */}
            <div style={{
              display:'flex', alignItems:'center', gap:'6px',
              background: userLocation ? C.greenPale : C.surface3,
              border:`1px solid ${userLocation ? C.greenBorder : C.border2}`,
              borderRadius:'100px', padding:'5px 14px',
              fontSize:'12px', fontWeight:600,
              color: userLocation ? C.greenText : C.text4,
            }}>
              <span style={{
                width:'6px', height:'6px', borderRadius:'50%',
                background: userLocation ? C.green : C.text4,
                animation: userLocation ? 'pulseGreen 2s ease infinite' : 'none',
              }}/>
              {userLocation ? 'GPS Live' : 'GPS Unavailable'}
            </div>

            {/* Donor count */}
            <div style={{
              display:'flex', alignItems:'center', gap:'6px',
              background:C.redPale, border:`1px solid ${C.redBorder}`,
              borderRadius:'100px', padding:'5px 14px',
              fontSize:'12px', fontWeight:600, color:C.red,
            }}>
              🩸 {displayDonors.length} {showNearbyOnly ? `within ${radius}km` : 'across India'}
            </div>

            {/* Available */}
            <div style={{
              background:C.surface2, border:`1px solid ${C.border}`,
              borderRadius:'100px', padding:'5px 14px',
              fontSize:'12px', fontWeight:500, color:C.text3,
            }}>
              {availableCount} available
            </div>
          </div>

          {/* Right — controls */}
          <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap' }}>
            {/* Nearby toggle */}
            <button className="ctrl-btn" onClick={() => setShowNearbyOnly(p => !p)} style={{
              background: showNearbyOnly
                ? `linear-gradient(135deg, #b91c1c, #dc2626)`
                : C.surface2,
              color:  showNearbyOnly ? '#fff' : C.text3,
              border: `1.5px solid ${showNearbyOnly ? 'transparent' : C.border2}`,
              borderRadius:'10px', padding:'8px 16px',
              fontSize:'12px', fontWeight:600, fontFamily:font,
              boxShadow: showNearbyOnly ? '0 4px 14px rgba(185,28,28,0.25)' : 'none',
              display:'flex', alignItems:'center', gap:'6px',
            }}>
              {showNearbyOnly ? '🌍 Show All India' : '📍 Nearby Only'}
            </button>

            {/* Radius selector */}
            {showNearbyOnly && userLocation && (
              <select className="radius-sel" value={radius}
                onChange={e => setRadius(Number(e.target.value))} style={{
                  background:C.surface2, border:`1.5px solid ${C.border2}`,
                  borderRadius:'10px', padding:'8px 28px 8px 12px',
                  fontSize:'12px', fontWeight:600, color:C.text2,
                  fontFamily:font, cursor:'pointer', appearance:'none',
                  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238c5a56' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
                  backgroundRepeat:'no-repeat', backgroundPosition:'right 10px center',
                  transition:'border-color .2s',
                }}>
                <option value={10}>📏 10 km</option>
                <option value={25}>📏 25 km</option>
                <option value={50}>📏 50 km</option>
              </select>
            )}

            {/* Refresh */}
            <button className="ctrl-btn" onClick={fetchDonors} disabled={dataLoading} style={{
              background:C.surface, border:`1.5px solid ${C.border2}`,
              borderRadius:'10px', padding:'8px 16px',
              fontSize:'12px', fontWeight:600, color:C.text3, fontFamily:font,
              display:'flex', alignItems:'center', gap:'6px',
              opacity: dataLoading ? 0.6 : 1,
              cursor: dataLoading ? 'wait' : 'pointer',
            }}>
              {dataLoading
                ? <><div style={{ width:'12px', height:'12px', border:'2px solid #ddb5ac', borderTopColor:C.red, borderRadius:'50%', animation:'spin .7s linear infinite' }}/> Loading</>
                : <>↻ Refresh ({donors.length})</>
              }
            </button>
          </div>
        </div>

        {/* ── GOOGLE MAP ── */}
        <LoadScript
          googleMapsApiKey="AIzaSyComty1jvpZJn2Kh9569NhGYD3KMGX2Ixk"
          onLoad={() => setMapReady(true)}
        >
          <div style={{
            background:C.surface, border:`1.5px solid ${C.border}`,
            borderRadius:'16px', overflow:'hidden', marginBottom:'16px',
            boxShadow:'0 4px 24px rgba(185,28,28,0.07)',
          }}>
            {/* Map top bar */}
            <div style={{
              padding:'12px 20px', borderBottom:`1px solid ${C.border}`,
              background:`linear-gradient(135deg, #fff8f5, #ffffff)`,
              display:'flex', alignItems:'center', justifyContent:'space-between',
            }}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                <span style={{ width:'7px', height:'7px', borderRadius:'50%', background:mapReady ? C.green : C.amber, animation: mapReady ? 'pulseGreen 2s ease infinite' : 'none' }}/>
                <span style={{ fontSize:'12px', fontWeight:600, color: mapReady ? C.greenText : C.amber }}>
                  {mapReady ? 'Map loaded · Click a pin for donor details' : 'Loading map...'}
                </span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'16px' }}>
                {[
                  { color:'#b91c1c', label:'Blood donor' },
                  { color:C.blue,   label:'Your location' },
                ].map(item => (
                  <div key={item.label} style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'11px', color:C.text4, fontWeight:500 }}>
                    <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:item.color }}/>
                    {item.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Map itself */}
            <div style={{ padding:'12px', background:C.bgWarm }}>
              <div style={{ borderRadius:'12px', overflow:'hidden', border:`1px solid ${C.border}` }}>
                {mapReady ? (
                  <GoogleMap
                    mapContainerStyle={MAP_STYLE}
                    center={center}
                    zoom={showNearbyOnly ? 12 : 5}
                    options={{
                      styles:[
                        { featureType:'poi', stylers:[{ visibility:'off' }] },
                        { featureType:'transit', stylers:[{ visibility:'off' }] },
                        { featureType:'water', elementType:'geometry', stylers:[{ color:'#dbeafe' }] },
                        { featureType:'landscape', elementType:'geometry', stylers:[{ color:'#fdf6f0' }] },
                        { featureType:'road', elementType:'geometry', stylers:[{ color:'#fff3ef' }] },
                        { featureType:'road', elementType:'geometry.stroke', stylers:[{ color:'#f0ddd8' }] },
                        { featureType:'administrative', elementType:'labels.text.fill', stylers:[{ color:'#8c5a56' }] },
                      ],
                    }}
                  >
                    {/* GPS marker */}
                    {userLocation && (
                      <MarkerF
                        position={userLocation}
                        title="You are here"
                        icon={getMarkerIcon('blue')}
                      />
                    )}

                    {/* Donor markers */}
                    {displayDonors.map((donor, idx) => (
                      <MarkerF
                        key={donor._id || `d-${idx}`}
                        position={{ lat:donor.location.coordinates[1], lng:donor.location.coordinates[0] }}
                        title={`${donor.name} · ${donor.bloodGroup}`}
                        icon={getMarkerIcon('red')}
                        onClick={() => setSelectedDonor(donor)}
                      />
                    ))}

                    {/* Info window */}
                    {selectedDonor && (
                      <InfoWindow
                        position={{ lat:selectedDonor.location.coordinates[1], lng:selectedDonor.location.coordinates[0] }}
                        onCloseClick={() => setSelectedDonor(null)}
                      >
                        <div style={{ fontFamily:font, padding:'4px', minWidth:'260px', maxWidth:'300px' }}>
                          {/* Blood badge + name */}
                          <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'12px' }}>
                            <div style={{
                              width:'48px', height:'48px', borderRadius:'12px', flexShrink:0,
                              background: (BLOOD_COLORS[selectedDonor.bloodGroup] || C.red) + '18',
                              border:`1.5px solid ${(BLOOD_COLORS[selectedDonor.bloodGroup] || C.red)}30`,
                              display:'flex', alignItems:'center', justifyContent:'center',
                              fontFamily:serif, fontSize:'15px', fontWeight:600,
                              color: BLOOD_COLORS[selectedDonor.bloodGroup] || C.red,
                            }}>{selectedDonor.bloodGroup}</div>
                            <div>
                              <div style={{ fontFamily:serif, fontSize:'16px', fontWeight:600, color:C.text, marginBottom:'2px' }}>{selectedDonor.name}</div>
                              <div style={{
                                display:'inline-flex', alignItems:'center', gap:'4px',
                                background: selectedDonor.available !== false ? C.greenPale : '#fafafa',
                                border:`1px solid ${selectedDonor.available !== false ? C.greenBorder : C.border}`,
                                borderRadius:'100px', padding:'2px 9px',
                                fontSize:'10px', fontWeight:600,
                                color: selectedDonor.available !== false ? C.greenText : C.text4,
                              }}>
                                <span style={{ width:'4px', height:'4px', borderRadius:'50%', background:selectedDonor.available !== false ? C.green : C.text4 }}/>
                                {selectedDonor.available !== false ? 'Available' : 'Unavailable'}
                              </div>
                            </div>
                          </div>

                          {/* Details */}
                          <div style={{ fontSize:'12px', color:C.text3, marginBottom:'12px', lineHeight:1.8 }}>
                            <div>📍 {selectedDonor.city}{selectedDonor.district ? `, ${selectedDonor.district}` : ''}</div>
                            {selectedDonor.state && <div>🏛️ {selectedDonor.state}</div>}
                            {userLocation && selectedDonor.distance && (
                              <div style={{ color:C.green, fontWeight:600, marginTop:'4px' }}>
                                📏 {selectedDonor.distance} km away
                              </div>
                            )}
                          </div>

                          {/* Call button */}
                          <a href={`tel:${selectedDonor.phone}`} className="info-call" style={{
                            display:'block', width:'100%',
                            background:`linear-gradient(135deg, #16a34a, #22c55e)`,
                            color:'#fff', borderRadius:'10px',
                            padding:'10px 14px', textAlign:'center',
                            fontSize:'13px', fontWeight:700, textDecoration:'none',
                            fontFamily:font, letterSpacing:'0.01em',
                            boxShadow:'0 4px 14px rgba(22,163,74,0.25)',
                          }}>
                            📞 Call {selectedDonor.phone}
                          </a>
                        </div>
                      </InfoWindow>
                    )}
                  </GoogleMap>
                ) : (
                  // Loading placeholder
                  <div style={{
                    height:'520px', display:'flex', flexDirection:'column',
                    alignItems:'center', justifyContent:'center',
                    background:`linear-gradient(135deg, #fdf6f0, #fff8f5)`,
                  }}>
                    <div style={{
                      width:'56px', height:'56px', borderRadius:'16px',
                      background:`linear-gradient(135deg, #b91c1c, #dc2626)`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:'26px', marginBottom:'20px',
                      boxShadow:'0 8px 24px rgba(185,28,28,0.25)',
                      animation:'pulseRed 2s ease infinite',
                    }}>🗺️</div>
                    <div style={{ fontFamily:serif, fontSize:'20px', fontWeight:600, color:C.text, marginBottom:'8px' }}>
                      Loading map...
                    </div>
                    <div style={{ fontSize:'13px', color:C.text4 }}>
                      {donors.length > 0 ? `${donors.length} donors ready to display` : 'Fetching donor data...'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </LoadScript>

        {/* ── DONOR LIST ── */}
        {displayDonors.length > 0 && (
          <div className="fa" style={{
            background:C.surface, border:`1.5px solid ${C.border}`,
            borderRadius:'16px', overflow:'hidden',
            boxShadow:'0 2px 12px rgba(185,28,28,0.05)',
          }}>
            {/* List header */}
            <div style={{
              padding:'16px 22px', borderBottom:`1px solid ${C.border}`,
              display:'flex', alignItems:'center', justifyContent:'space-between',
              background:`linear-gradient(135deg, #fff8f5, #ffffff)`,
            }}>
              <div style={{ fontFamily:serif, fontSize:'16px', fontWeight:600, color:C.text }}>
                {showNearbyOnly ? `Nearby Donors · ${radius}km radius` : 'Donors across India'}
              </div>
              <div style={{ fontSize:'12px', color:C.text4, fontWeight:500 }}>
                Showing {Math.min(8, displayDonors.length)} of {displayDonors.length}
              </div>
            </div>

            {/* Donor rows */}
            <div style={{ maxHeight:'360px', overflowY:'auto', padding:'10px 12px' }}>
              {displayDonors.slice(0, 8).map((donor, idx) => {
                const bgColor = BLOOD_COLORS[donor.bloodGroup] || C.red;
                return (
                  <div key={donor._id || idx} className="donor-row" style={{
                    display:'flex', alignItems:'center', gap:'14px',
                    padding:'13px 14px', borderRadius:'12px', marginBottom:'6px',
                    background:C.bgWarm, border:`1px solid ${C.border}`,
                    boxShadow:'0 1px 4px rgba(185,28,28,0.03)',
                  }} onClick={() => setSelectedDonor(donor)}>

                    {/* Blood badge */}
                    <div style={{
                      width:'44px', height:'44px', borderRadius:'11px', flexShrink:0,
                      background: bgColor + '14',
                      border:`1.5px solid ${bgColor}28`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontFamily:serif, fontSize:'13px', fontWeight:600, color:bgColor,
                    }}>{donor.bloodGroup}</div>

                    {/* Info */}
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:600, fontSize:'14px', color:C.text, marginBottom:'2px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {donor.name}
                      </div>
                      <div style={{ fontSize:'12px', color:C.text3 }}>
                        📍 {donor.city}{donor.state ? `, ${donor.state}` : ''}
                        {userLocation && (
                          <span style={{ color:C.green, fontWeight:600, marginLeft:'10px' }}>
                            {calculateDistance(userLocation, donor.location.coordinates)} km
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Availability */}
                    <div style={{
                      display:'flex', alignItems:'center', gap:'4px',
                      padding:'3px 10px', borderRadius:'100px',
                      fontSize:'10px', fontWeight:600, flexShrink:0,
                      background: donor.available !== false ? C.greenPale : '#fafafa',
                      color: donor.available !== false ? C.greenText : C.text4,
                      border:`1px solid ${donor.available !== false ? C.greenBorder : C.border}`,
                    }}>
                      <span style={{ width:'4px', height:'4px', borderRadius:'50%', background:donor.available !== false ? C.green : C.text4 }}/>
                      {donor.available !== false ? 'Available' : 'Unavailable'}
                    </div>

                    {/* Call */}
                    <a href={`tel:${donor.phone}`} className="call-btn"
                      onClick={e => e.stopPropagation()}
                      style={{
                        background:`linear-gradient(135deg, #16a34a, #22c55e)`,
                        color:'#fff', borderRadius:'10px', padding:'8px 14px',
                        fontSize:'12px', fontWeight:700, textDecoration:'none',
                        fontFamily:font, flexShrink:0,
                        boxShadow:'0 3px 10px rgba(22,163,74,0.2)',
                        display:'flex', alignItems:'center', gap:'5px',
                      }}>
                      📞 Call
                    </a>
                  </div>
                );
              })}

              {displayDonors.length > 8 && (
                <div style={{
                  textAlign:'center', padding:'14px',
                  fontSize:'12px', color:C.text4, fontWeight:500,
                }}>
                  + {displayDonors.length - 8} more donors · zoom in or use "Nearby Only"
                </div>
              )}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!dataLoading && displayDonors.length === 0 && (
          <div style={{
            textAlign:'center', padding:'48px 24px',
            background:C.surface, border:`1.5px solid ${C.border}`,
            borderRadius:'16px',
          }}>
            <div style={{ fontSize:'36px', marginBottom:'12px' }}>🔍</div>
            <div style={{ fontFamily:serif, fontSize:'18px', color:C.text, marginBottom:'6px' }}>No donors found</div>
            <div style={{ fontSize:'13px', color:C.text4, lineHeight:1.6 }}>
              {showNearbyOnly ? `No donors within ${radius}km of your location. Try a larger radius or view all India.` : 'No donors registered yet. Be the first to register!'}
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default MapView;
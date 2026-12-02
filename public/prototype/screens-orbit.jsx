// ORBI Orbit — map view of who's setting tables near you.
// Stylized hand-drawn NYC topology with terracotta pins for each reservation.

const { useState: uS2, useEffect: uE2 } = React;

// Restaurant location data — approximate geo positions mapped to map percentages
// Map coordinate system: 0-100% for both x and y (left/top of the map svg viewport).
// Manhattan is on the left side, Brooklyn on the right side, East River between.
const ORBI_LOCATIONS = {
  'Nolita':           { x: 35, y: 64,  borough: 'manhattan' },
  'Fort Greene':      { x: 72, y: 72,  borough: 'brooklyn' },
  'Dimes Square':     { x: 42, y: 71,  borough: 'manhattan' },
  'East Village':     { x: 41, y: 56,  borough: 'manhattan' },
  'Williamsburg':     { x: 78, y: 52,  borough: 'brooklyn' },
  'Lower East Side':  { x: 45, y: 60,  borough: 'manhattan' },
  'West Village':     { x: 28, y: 58,  borough: 'manhattan' },
  'Brooklyn':         { x: 70, y: 65,  borough: 'brooklyn' },
};

// Stylized NYC map background — soft paper map with neighborhoods and the river.
function NYCMap({ t, children }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: t.bgSoft }}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {/* Manhattan landmass */}
        <path d="M 18 0 L 20 8 L 22 18 L 24 32 L 26 48 L 30 60 L 38 72 L 42 80 L 45 92 L 48 100 L 0 100 L 0 0 Z"
              fill={t.paper} stroke={t.hairline} strokeWidth="0.2" />
        {/* Brooklyn / Queens landmass */}
        <path d="M 100 0 L 100 100 L 56 100 L 54 86 L 56 76 L 60 68 L 66 60 L 72 52 L 78 44 L 84 36 L 90 24 L 96 14 L 100 0 Z"
              fill={t.paper} stroke={t.hairline} strokeWidth="0.2" />
        {/* River — water, slightly cooler tone */}
        <path d="M 18 0 L 20 8 L 22 18 L 24 32 L 26 48 L 30 60 L 38 72 L 42 80 L 45 92 L 48 100 L 56 100 L 54 86 L 56 76 L 60 68 L 66 60 L 72 52 L 78 44 L 84 36 L 90 24 L 96 14 L 100 0 Z"
              fill={t.bgSoft} opacity="0" />
        {/* Subtle street grid — diagonals on Manhattan (avenues / streets) */}
        {Array.from({ length: 22 }).map((_, i) => (
          <line key={'a' + i} x1={-2 + i * 5} y1="0" x2={-12 + i * 5} y2="100" stroke={t.hairline} strokeWidth="0.15" />
        ))}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={'s' + i} x1="0" y1={i * 6} x2="48" y2={i * 6 - 4} stroke={t.hairline} strokeWidth="0.15" />
        ))}
        {/* Brooklyn grid — different angle */}
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={'bk-a' + i} x1={50 + i * 4} y1="0" x2={60 + i * 4} y2="100" stroke={t.hairline} strokeWidth="0.15" />
        ))}
        {/* Parks suggestion — small green-grey rectangles */}
        <rect x="12" y="38" width="6" height="14" fill={t.vellum} opacity="0.55" />
        <rect x="68" y="50" width="4" height="8" fill={t.vellum} opacity="0.45" />
      </svg>

      {/* River label */}
      <div style={{ position: 'absolute', left: '49%', top: '38%', transform: 'rotate(-72deg)', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 12, color: t.inkFaint, letterSpacing: 1, opacity: 0.7, pointerEvents: 'none' }}>
        east river
      </div>

      {/* Neighborhood labels */}
      {[
        { label: 'WEST VILLAGE',  x: 16, y: 56 },
        { label: 'EAST VILLAGE',  x: 32, y: 49 },
        { label: 'NOLITA',        x: 32, y: 67 },
        { label: 'L.E.S.',        x: 43, y: 64 },
        { label: 'DIMES SQ',      x: 39, y: 75 },
        { label: 'WILLIAMSBURG',  x: 72, y: 46 },
        { label: 'FORT GREENE',   x: 66, y: 76 },
        { label: 'BROOKLYN',      x: 84, y: 88 },
        { label: 'MANHATTAN',     x: 12, y: 22 },
      ].map((n, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${n.x}%`, top: `${n.y}%`,
          transform: 'translate(-50%, -50%)',
          fontFamily: ORBI_TYPE.mono, fontSize: 7.5, letterSpacing: 1.2,
          color: t.inkMuted, fontWeight: 500, pointerEvents: 'none',
          textShadow: `0 0 4px ${t.paper}`,
        }}>{n.label}</div>
      ))}

      {children}
    </div>
  );
}

// Animated terracotta pin — a "you have a seat" marker.
function MapPin({ r, t, active, onClick, isMine }) {
  const loc = ORBI_LOCATIONS[r.neighborhood] || { x: 50, y: 50 };
  const open = r.spots - r.taken;
  const tonight = r.id === 'r1'; // demo: first one is tonight
  const occ = ORBI_OCCASIONS.find(o => o.label === r.occasion) || { dot: t.terracotta };
  return (
    <button onClick={onClick} style={{
      position: 'absolute', left: `${loc.x}%`, top: `${loc.y}%`,
      transform: `translate(-50%, -100%) ${active ? 'scale(1.15)' : 'scale(1)'}`,
      transformOrigin: 'bottom center',
      background: 'none', border: 'none', padding: 0, cursor: 'pointer',
      transition: 'transform 0.2s',
      zIndex: active ? 10 : 5,
    }}>
      {/* Pulse ring for tonight's tables */}
      {tonight && !active && (
        <div style={{
          position: 'absolute', bottom: 4, left: '50%', transform: 'translateX(-50%)',
          width: 38, height: 38, borderRadius: '50%',
          background: t.terracotta, opacity: 0.35,
          animation: 'orbi-pulse-ring 1.8s infinite',
        }} />
      )}
      {/* The pin body — teardrop shape */}
      <div style={{ position: 'relative' }}>
        <svg width="38" height="46" viewBox="0 0 38 46" style={{ filter: 'drop-shadow(0 4px 6px rgba(42,31,25,0.35))' }}>
          <path d="M 19 4 C 27.3 4 33 9.7 33 18 C 33 27 19 42 19 42 C 19 42 5 27 5 18 C 5 9.7 10.7 4 19 4 Z"
                fill={r.full ? t.inkMuted : t.terracotta}
                stroke="#FFFAEE" strokeWidth="1.5" />
          <circle cx="19" cy="18" r="8" fill="#FFFAEE" />
        </svg>
        <div style={{
          position: 'absolute', top: 10, left: 0, right: 0, textAlign: 'center',
          fontFamily: ORBI_TYPE.display, fontStyle: 'italic',
          fontSize: 17, lineHeight: 1, letterSpacing: -0.5,
          color: r.full ? t.inkMuted : t.ember, pointerEvents: 'none',
        }}>
          {r.full ? '–' : open}
        </div>
        {/* Tiny occasion dot at base */}
        <div style={{
          position: 'absolute', bottom: 8, left: '50%', transform: 'translate(-50%, 50%)',
          width: 6, height: 6, borderRadius: '50%', background: occ.dot,
          boxShadow: '0 0 0 1.5px #FFFAEE',
        }} />
      </div>
    </button>
  );
}

// "You are here" dot
function MeDot({ t }) {
  return (
    <div style={{ position: 'absolute', left: '34%', top: '54%', transform: 'translate(-50%, -50%)', zIndex: 4, pointerEvents: 'none' }}>
      <div style={{ position: 'relative', width: 14, height: 14 }}>
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: t.ink, opacity: 0.2, animation: 'orbi-pulse-ring 2s infinite' }} />
        <div style={{ position: 'absolute', inset: 3, borderRadius: '50%', background: t.ink, boxShadow: `0 0 0 2px ${t.paper}` }} />
      </div>
    </div>
  );
}

// Main orbit screen
function OrbitScreen({ t, dark, nav, state, setState, hideHeader = false }) {
  const [selected, setSelected] = uS2(null);
  const [occFilter, setOccFilter] = uS2(null);

  const list = state.reservations.filter(r => {
    if (occFilter) return r.occasion === occFilter;
    return true;
  });

  const sel = selected ? list.find(r => r.id === selected) : null;
  const occs = [...new Set(state.reservations.map(r => r.occasion))];

  // When embedded inside HomeScreen, hide the big header — only show the
  // occasion filter chips floating over the map.
  const mapTop = hideHeader ? 110 : 196;

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden' }}>
      {!hideHeader && (
        <div style={{ padding: '64px 20px 0', position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>
                orbit · who's near
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1, color: t.ink, letterSpacing: -0.8 }}>
                tables<br/>near you.
              </div>
            </div>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: t.ink }}>
              <IcSearch size={20} stroke={1.6} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginTop: 16, paddingBottom: 4 }}>
            <button onClick={() => setOccFilter(null)}
              style={{
                padding: '6px 12px', borderRadius: 999, border: `1px solid ${!occFilter ? t.ink : t.divider}`,
                background: !occFilter ? t.ink : 'transparent',
                color: !occFilter ? t.paper : t.inkSoft,
                fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500, whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
              }}>all</button>
            {occs.map(o => {
              const dot = (ORBI_OCCASIONS.find(x => x.label === o) || { dot: t.terracotta }).dot;
              const active = occFilter === o;
              return (
                <button key={o} onClick={() => setOccFilter(o)}
                  style={{
                    padding: '6px 12px', borderRadius: 999, border: `1px solid ${active ? t.ink : t.divider}`,
                    background: active ? t.ink : 'transparent',
                    color: active ? t.paper : t.inkSoft,
                    fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500, whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: active ? ORBI_ON : dot }} />
                  {o}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Occasion filter chip strip — floating when embedded */}
      {hideHeader && (
        <div style={{ position: 'absolute', top: 110, left: 0, right: 0, zIndex: 25, padding: '0 16px' }}>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '0 0 4px' }}>
            <button onClick={() => setOccFilter(null)}
              style={{
                padding: '6px 12px', borderRadius: 999, border: 'none',
                background: !occFilter ? t.ink : t.paper, color: !occFilter ? t.paper : t.inkSoft,
                fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500, whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
                boxShadow: `0 4px 14px -6px rgba(42,31,25,0.25)`,
              }}>all</button>
            {occs.map(o => {
              const dot = (ORBI_OCCASIONS.find(x => x.label === o) || { dot: t.terracotta }).dot;
              const active = occFilter === o;
              return (
                <button key={o} onClick={() => setOccFilter(o)}
                  style={{
                    padding: '6px 12px', borderRadius: 999, border: 'none',
                    background: active ? t.ink : t.paper,
                    color: active ? t.paper : t.inkSoft,
                    fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500, whiteSpace: 'nowrap', cursor: 'pointer', flexShrink: 0,
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    boxShadow: `0 4px 14px -6px rgba(42,31,25,0.25)`,
                  }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: active ? ORBI_ON : dot }} />
                  {o}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Map area */}
      <div style={{ position: 'absolute', top: hideHeader ? 150 : mapTop, left: 0, right: 0, bottom: 0 }} onClick={() => setSelected(null)}>
        <NYCMap t={t}>
          <MeDot t={t} />
          {list.map(r => (
            <MapPin key={r.id} r={r} t={t}
              active={selected === r.id}
              onClick={(e) => { e.stopPropagation(); setSelected(r.id); }} />
          ))}
        </NYCMap>
      </div>

      {/* Map overlay legend */}
      <div style={{
        position: 'absolute', left: 16, bottom: sel ? 280 : 130, zIndex: 11,
        background: 'rgba(255,250,238,0.86)', backdropFilter: 'blur(8px)',
        borderRadius: 10, padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 4,
        boxShadow: `0 8px 24px -10px rgba(42,31,25,0.25)`,
        fontFamily: ORBI_TYPE.mono, fontSize: 9, color: t.inkSoft, letterSpacing: 0.6, textTransform: 'uppercase',
        transition: 'bottom 0.3s',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.ink }} />
          you
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.terracotta }} />
          open seats
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: t.inkMuted }} />
          full
        </div>
      </div>

      {/* Bottom sheet with selected reservation */}
      {sel && (
        <div onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute', left: 12, right: 12, bottom: 110, zIndex: 20,
            background: t.paper, borderRadius: 18, overflow: 'hidden',
            boxShadow: `0 1px 0 ${t.hairline}, 0 24px 48px -20px rgba(42,31,25,0.4)`,
            animation: 'orbi-fadein 0.25s',
          }}>
          <div style={{ position: 'relative', height: 120 }}>
            <div style={{ position: 'absolute', inset: 0, background: `url(${sel.img}) center/cover` }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,12,6,0.2) 0%, rgba(20,12,6,0.7) 100%)' }} />
            <button onClick={() => setSelected(null)}
              style={{ position: 'absolute', top: 10, right: 10, width: 28, height: 28, borderRadius: '50%', border: 'none', background: 'rgba(20,12,6,0.5)', backdropFilter: 'blur(8px)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IcX size={13} />
            </button>
            <div style={{ position: 'absolute', bottom: 12, left: 14, right: 14, color: '#fff' }}>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.2, textTransform: 'uppercase', opacity: 0.85, marginBottom: 2 }}>
                {sel.neighborhood} · {sel.dateLabel}, {sel.time}
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 26, lineHeight: 1, letterSpacing: -0.4 }}>
                {sel.restaurant}
              </div>
            </div>
          </div>
          <div style={{ padding: '12px 14px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Avatar src={sel.host.img} size={28} />
            <div style={{ flex: 1, fontSize: 12.5, color: t.inkSoft, lineHeight: 1.3 }}>
              hosted by <span style={{ color: t.ink, fontFamily: ORBI_TYPE.display, fontStyle: 'italic' }}>{sel.host.name}</span>
              <span style={{ color: t.inkMuted }}> · {sel.occasion}</span>
            </div>
            <button onClick={() => { setState(x => ({ ...x, selectedId: sel.id })); nav('detail'); }}
              style={{
                padding: '8px 14px', borderRadius: 999, border: 'none',
                background: sel.full ? t.surface : t.ink, color: sel.full ? t.inkMuted : t.paper,
                fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: sel.full ? 'default' : 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }} disabled={sel.full}>
              {sel.full ? 'full' : (
                <>
                  {sel.spots - sel.taken} open
                  <IcArrowR size={12} stroke={2.2} />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { OrbitScreen, NYCMap, MapPin, ORBI_LOCATIONS });

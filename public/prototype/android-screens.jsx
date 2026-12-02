// ORBI on Android — parity screens. Material 3 conventions on top of ORBI tokens.
// Square-ish corners, top app bar, bottom navigation bar with active indicators.

// Custom Android shell using ORBI tokens (the default AndroidDevice ships Material mint).
function AndroidShell({ children, width = 412, height = 892 }) {
  const t = ORBI_LIGHT;
  return (
    <div style={{
      width, height, borderRadius: 24, overflow: 'hidden',
      background: t.bg, position: 'relative',
      border: `7px solid #2a251f`,
      boxShadow: '0 30px 80px rgba(0,0,0,0.25)',
      fontFamily: ORBI_TYPE.sans,
    }}>
      {/* status bar */}
      <div style={{ height: 36, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 18px', position: 'relative', zIndex: 50 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: t.ink, letterSpacing: 0.1 }}>9:30</span>
        <div style={{ position: 'absolute', top: 8, left: '50%', transform: 'translateX(-50%)', width: 18, height: 18, borderRadius: '50%', background: '#2a251f' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <svg width="14" height="11" viewBox="0 0 14 11"><path d="M7 11L0 4a10 10 0 0114 0L7 11z" fill={t.ink}/></svg>
          <svg width="13" height="11" viewBox="0 0 13 11"><rect x="3" y="1.5" width="7" height="9.5" rx="1.2" fill={t.ink}/><rect x="5" y="0.5" width="3" height="1.4" rx="0.3" fill={t.ink}/></svg>
        </div>
      </div>
      <div style={{ position: 'absolute', top: 36, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
      {/* gesture nav */}
      <div style={{ position: 'absolute', bottom: 6, left: '50%', transform: 'translateX(-50%)', width: 108, height: 4, borderRadius: 2, background: t.ink, opacity: 0.5 }} />
    </div>
  );
}

// Bottom nav (Material 3 NavigationBar)
function AndroidBottomNav({ active, onNav, t }) {
  const items = [
    { id: 'home',          icon: IcHome, label: 'Feed' },
    { id: 'photos',        icon: IcGrid, label: 'Memories' },
    { id: 'create',        icon: IcPlus, label: 'Host' },
    { id: 'notifications', icon: IcBell, label: 'Pings' },
    { id: 'profile',       icon: IcUser, label: 'You' },
  ];
  return (
    <div style={{
      height: 80, background: t.paper, borderTop: `1px solid ${t.hairline}`,
      display: 'flex', justifyContent: 'space-around', alignItems: 'flex-start',
      padding: '10px 4px 0', position: 'relative', zIndex: 5,
    }}>
      {items.map(it => {
        const Icon = it.icon;
        const isActive = active === it.id;
        return (
          <button key={it.id} onClick={() => onNav(it.id)}
            style={{ background: 'none', border: 'none', padding: '6px 10px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div style={{
              padding: '4px 18px', borderRadius: 999,
              background: isActive ? t.vellum : 'transparent',
              transition: 'background 0.15s',
            }}>
              <Icon size={22} color={t.ink} stroke={isActive ? 2 : 1.6} />
            </div>
            <span style={{ fontSize: 11, fontWeight: 500, color: isActive ? t.ink : t.inkMuted, letterSpacing: 0.1 }}>
              {it.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// Material 3 Large Top App Bar
function AndroidTopBar({ t, title, kicker, action }) {
  return (
    <div style={{ padding: '4px 4px 0', background: t.bg }}>
      <div style={{ height: 56, display: 'flex', alignItems: 'center', padding: '0 6px' }}>
        <button style={{ width: 44, height: 44, borderRadius: '50%', background: 'none', border: 'none', color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <IcLogo size={22} color={t.terracotta} />
        </button>
        <div style={{ flex: 1 }} />
        <button style={{ width: 44, height: 44, borderRadius: '50%', background: 'none', border: 'none', color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <IcSearch size={22} stroke={1.6} />
        </button>
      </div>
      <div style={{ padding: '8px 24px 18px' }}>
        {kicker && (
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>
            {kicker}
          </div>
        )}
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 34, lineHeight: 1.0, color: t.ink, letterSpacing: -0.6 }}>
          {title}
        </div>
      </div>
    </div>
  );
}

// ─── Android Home ──────────────────────────────────────────────────────
function AndroidHome() {
  const t = ORBI_LIGHT;
  const [active, setActive] = React.useState('home');
  const list = seedReservations();
  return (
    <AndroidShell>
      <AndroidTopBar t={t} kicker="this week · new york" title={<>who’s making<br/>plans.</>} />
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 16px 100px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {list.slice(0, 4).map(r => (
          <ResvCard key={r.id} r={r} t={t} onTap={() => {}} />
        ))}
      </div>
      {/* FAB — Material 3 */}
      <button style={{ position: 'absolute', right: 24, bottom: 110, width: 56, height: 56, borderRadius: 18, background: t.ink, color: t.paper, border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: `0 8px 20px -6px ${t.ink}` }}>
        <IcPlus size={22} stroke={2} />
      </button>
      <AndroidBottomNav active={active} onNav={setActive} t={t} />
    </AndroidShell>
  );
}

// ─── Android Create ───────────────────────────────────────────────────
function AndroidCreate() {
  const t = ORBI_LIGHT;
  return (
    <AndroidShell>
      <div style={{ padding: '4px 4px 0', background: t.bg }}>
        <div style={{ height: 56, display: 'flex', alignItems: 'center', padding: '0 6px' }}>
          <button style={{ width: 44, height: 44, borderRadius: '50%', background: 'none', border: 'none', color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IcX size={22} />
          </button>
          <div style={{ flex: 1, fontSize: 18, color: t.ink, letterSpacing: 0.1, marginLeft: 6 }}>Open a plan</div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px 24px' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 34, lineHeight: 1.0, color: t.ink, letterSpacing: -0.6, marginBottom: 18 }}>
          what’s the<br/>plan?
        </div>
        {/* Kind-of-plan selector */}
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 10 }}>kind of plan</div>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 18 }}>
          {ORBI_KINDS.map((k, i) => {
            const K = window[k.icon] || IcSeatF;
            const on = i === 0;
            return (
              <div key={k.id} style={{
                flexShrink: 0, padding: '10px 14px', borderRadius: 12,
                border: `1px solid ${on ? t.terracotta : t.divider}`,
                background: on ? t.terracotta : 'transparent',
                color: on ? '#fff' : t.inkSoft,
                fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 500,
                display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 70,
              }}>
                <K size={20} color={on ? '#fff' : t.ink} stroke={1.7} />
                {k.label}
              </div>
            );
          })}
        </div>
        {/* Material 3 outlined text field */}
        <MdField t={t} label="place" value="Estela" />
        <MdField t={t} label="neighborhood" value="Nolita" />
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1 }}><MdField t={t} label="day" value="Thursday" /></div>
          <div style={{ flex: 1 }}><MdField t={t} label="time" value="7:30pm" /></div>
        </div>
        {/* seats stepper */}
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted, marginTop: 20, marginBottom: 10 }}>
          seats at the table
        </div>
        <div style={{ background: t.paper, border: `1px solid ${t.divider}`, borderRadius: 8, padding: '14px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, color: t.ink, lineHeight: 1 }}>4</div>
            <div style={{ fontSize: 11.5, color: t.inkMuted, marginTop: 4 }}>including you</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[<IcX size={14} />, <IcPlus size={14} />].map((ic, i) => (
              <button key={i} style={{ width: 36, height: 36, borderRadius: '50%', border: `1px solid ${t.divider}`, background: 'transparent', color: t.ink, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{ic}</button>
            ))}
          </div>
        </div>

        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted, marginTop: 22, marginBottom: 10 }}>
          the occasion
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ORBI_OCCASIONS.slice(0, 6).map((o, i) => (
            <div key={o.id} style={{
              padding: '7px 14px', borderRadius: 8,
              border: `1px solid ${i === 1 ? t.terracotta : t.divider}`,
              background: i === 1 ? t.terracotta : 'transparent',
              color: i === 1 ? '#fff' : t.inkSoft,
              fontSize: 12.5, fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: 7,
            }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: i === 1 ? '#fff' : o.dot }} />
              {o.label}
            </div>
          ))}
        </div>

        {/* Filled button — M3 */}
        <button style={{ marginTop: 28, width: '100%', padding: '16px', borderRadius: 100, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>
          Send the invitation
        </button>
      </div>
    </AndroidShell>
  );
}

const MdField = ({ t, label, value }) => (
  <div style={{ position: 'relative', marginTop: 14 }}>
    <div style={{ position: 'absolute', top: -8, left: 14, background: t.bg, padding: '0 6px', fontSize: 11, fontWeight: 500, color: t.terracotta, letterSpacing: 0.2, zIndex: 2 }}>
      {label}
    </div>
    <div style={{
      padding: '15px 16px', borderRadius: 6,
      border: `1.5px solid ${t.divider}`, background: t.bg,
      fontSize: 16, color: t.ink, letterSpacing: -0.2,
    }}>{value}</div>
  </div>
);

// ─── Android RSVP ──────────────────────────────────────────────────────
function AndroidRSVP() {
  const t = ORBI_LIGHT;
  const r = seedReservations()[0];
  return (
    <AndroidShell>
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 24px 80px' }}>
        <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 35%, ${t.vellum}80, transparent 60%)`, pointerEvents: 'none' }} />
        <Particles t={t} active />

        <div style={{
          width: '100%', maxWidth: 320, position: 'relative', zIndex: 2,
          background: t.paper, borderRadius: 6, padding: '36px 28px',
          boxShadow: `0 24px 56px -16px rgba(42,31,25,0.35), 0 1px 0 ${t.hairline}`,
          backgroundImage: `linear-gradient(135deg, ${t.paper}, ${t.surface})`,
        }}>
          <div style={{ position: 'absolute', top: -22, right: 28, width: 50, height: 50, borderRadius: '50%', background: t.terracotta, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, letterSpacing: -1, boxShadow: `0 4px 14px -2px ${t.terracotta}88` }}>O</div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 14 }}>
            pending · {r.dateLabel} · {r.time}
          </div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, color: t.ink, lineHeight: 1.05 }}>
            You’re saving a seat at
          </div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, color: t.terracotta, marginTop: 4, letterSpacing: -0.7 }}>
            {r.restaurant}.
          </div>
          <div style={{ marginTop: 16, fontSize: 14, color: t.inkSoft, lineHeight: 1.55 }}>
            You won’t see who else confirms. Everyone meets in person.
          </div>
        </div>

        <div style={{ marginTop: 26, display: 'flex', gap: 10, zIndex: 2 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ width: 32, height: 32, borderRadius: '50%', border: `1.5px dashed ${i === 0 ? t.terracotta : t.inkFaint}`, color: i === 0 ? t.terracotta : t.inkFaint, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 15 }}>?</div>
          ))}
        </div>
      </div>
      <div style={{ padding: '12px 20px 24px' }}>
        <button style={{ width: '100%', padding: '16px', borderRadius: 100, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
          Yes, save my seat <IcLock size={15} stroke={2.2} />
        </button>
      </div>
    </AndroidShell>
  );
}

// ─── Android Reveal ────────────────────────────────────────────────────
function AndroidReveal() {
  const t = ORBI_LIGHT;
  const attendees = [
    { name: 'You',    img: ORBI_IMAGES.p1, role: '' },
    { name: 'Naomi',  img: ORBI_IMAGES.p2, role: 'friend of a friend' },
    { name: 'Daniel', img: ORBI_IMAGES.p4, role: 'second cousin of Marcus' },
    { name: 'Iris',   img: ORBI_IMAGES.p6, role: 'your host' },
  ];
  return (
    <AndroidShell>
      <Particles t={t} active />
      <div style={{ padding: '16px 24px 0', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted }}>
          Last night · Lilia
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 36, lineHeight: 1.0, color: t.ink, marginTop: 12, letterSpacing: -0.6 }}>
          here’s who<br/>showed up.
        </div>
      </div>
      <div style={{ flex: 1, padding: '28px 24px 80px', overflowY: 'auto', position: 'relative', zIndex: 2 }}>
        {attendees.map((a, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', background: t.paper, borderRadius: 8, marginBottom: 10, border: `1px solid ${t.hairline}` }}>
            <Avatar src={a.img} size={48} ring ringColor={t.terracotta} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.ink, lineHeight: 1, letterSpacing: -0.3 }}>{a.name}</div>
              {a.role && <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 3, fontFamily: ORBI_TYPE.mono, letterSpacing: 0.3 }}>{a.role}</div>}
            </div>
            {i === 0 && <Pill color={t.terracotta} bg={t.vellum}>that’s you</Pill>}
          </div>
        ))}
      </div>
      <div style={{ padding: '12px 20px 24px', position: 'relative', zIndex: 3 }}>
        <button style={{ width: '100%', padding: '16px', borderRadius: 100, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
          Keep in touch with the table <IcArrowR size={16} stroke={2} />
        </button>
      </div>
    </AndroidShell>
  );
}

Object.assign(window, { AndroidShell, AndroidBottomNav, AndroidTopBar, AndroidHome, AndroidCreate, AndroidRSVP, AndroidReveal });

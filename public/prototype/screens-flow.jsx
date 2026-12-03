// ORBI flow screens — the special moments. RSVP confirm, Reveal, Connect.
// Plus archive screens: Photos, Profile, Notifications.

const { useState: uS, useEffect: uE, useRef: uR } = React;

// ─── RSVP confirm — the mystery moment ───────────────────────────────────
function RSVPScreen({ t, dark, nav, state, setState }) {
  const r = state.reservations.find(x => x.id === state.selectedId);
  const [phase, setPhase] = uS('prompt'); // prompt → sealing → sealed
  if (!r) return null;

  const confirm = () => {
    setPhase('sealing');
    setTimeout(() => {
      setState(x => ({
        ...x,
        rsvpedIds: [...x.rsvpedIds, r.id],
        reservations: x.reservations.map(res => res.id === r.id ? { ...res, taken: Math.min(res.spots, res.taken + 1) } : res),
      }));
      setPhase('sealed');
    }, 1400);
  };

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden' }}>
      {/* Soft radial light */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 35%, ${t.vellum}80, transparent 60%)`, pointerEvents: 'none', transition: 'opacity 1s', opacity: phase === 'sealed' ? 1 : 0.4 }} />
      {/* Subtle ambient particles */}
      <Particles t={t} active={phase !== 'prompt'} />

      {/* Top bar */}
      <div style={{ position: 'absolute', top: 56, left: 16, right: 16, display: 'flex', justifyContent: 'flex-end', zIndex: 5 }}>
        <button onClick={() => nav('detail')} style={{ width: 38, height: 38, borderRadius: '50%', border: 'none', background: t.surface, color: t.inkSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <IcX size={18} />
        </button>
      </div>

      {/* The envelope/card */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 28px 200px' }}>
        <div style={{
          width: '100%', maxWidth: 320,
          background: t.paper,
          borderRadius: 8,
          padding: '38px 30px',
          position: 'relative',
          boxShadow: phase === 'sealed' ? `0 0 0 1px ${t.terracotta}40, 0 24px 64px -16px ${t.terracotta}55, 0 2px 0 ${t.hairline}` : `0 24px 56px -16px rgba(42,31,25,0.35), 0 1px 0 ${t.hairline}`,
          transition: 'box-shadow 0.8s, transform 0.8s',
          transform: phase === 'sealing' ? 'scale(0.95) rotate(-1.5deg)' : 'scale(1) rotate(0)',
          // paper texture via gradient
          backgroundImage: `linear-gradient(135deg, ${t.paper}, ${t.surface})`,
        }}>
          {/* Wax seal */}
          <div style={{
            position: 'absolute', top: -22, right: 28,
            width: 50, height: 50, borderRadius: '50%',
            background: phase === 'sealed' ? t.ember : t.terracotta,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 4px 14px -2px ${t.terracotta}88, inset 1px 1px 2px rgba(255,255,255,0.25), inset -1px -1px 2px rgba(0,0,0,0.25)`,
            transition: 'transform 0.6s, background 0.4s',
            transform: phase !== 'prompt' ? 'scale(1.1) rotate(-8deg)' : 'scale(1) rotate(0)',
            color: '#fff', fontFamily: ORBI_TYPE.display, fontStyle: 'italic',
            fontSize: 22, letterSpacing: -1,
          }}>O</div>

          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 14 }}>
            {phase === 'sealed' ? 'sealed · ' : 'pending · '}{r.dateLabel} · {r.time}
          </div>

          {phase === 'sealed' ? (
            <>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1.0, color: t.ink, letterSpacing: -0.6 }}>
                Your seat<br/>is saved.
              </div>
              <div style={{ marginTop: 18, fontSize: 14.5, color: t.inkSoft, lineHeight: 1.55 }}>
                The table is sealed. You’ll find out who else is there <span style={{ color: t.terracotta, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 16 }}>at {r.restaurant}.</span>
              </div>
              <div style={{ marginTop: 22, padding: '14px 16px', background: t.vellum, borderRadius: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
                <IcCalendar size={18} color={t.ember} />
                <div style={{ fontSize: 12.5, color: t.inkSoft }}>
                  added to your calendar · we’ll remind you the morning of
                </div>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, lineHeight: 1.05, color: t.ink, letterSpacing: -0.4 }}>
                You’re saving a seat at
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 44, lineHeight: 1.0, color: t.terracotta, marginTop: 4, letterSpacing: -0.8 }}>
                {r.restaurant}.
              </div>
              <div style={{ marginTop: 18, fontSize: 14.5, color: t.inkSoft, lineHeight: 1.55 }}>
                You won’t see who else confirms. {r.host.name} won’t see who confirms.
                <br/><br/>
                Everyone meets in person.
              </div>
            </>
          )}
        </div>

        {/* Mystery silhouettes — placeholders for the other guests */}
        <div style={{ marginTop: 32, display: 'flex', alignItems: 'center', gap: 10, opacity: phase === 'sealing' ? 0.4 : 1, transition: 'opacity 0.6s' }}>
          {Array.from({ length: r.spots }).map((_, i) => (
            <div key={i} style={{
              width: 36, height: 36, borderRadius: '50%',
              border: `1.5px dashed ${i === 0 ? t.terracotta : t.inkFaint}`,
              background: i === 0 && phase === 'sealed' ? t.terracotta : 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: i === 0 && phase === 'sealed' ? ORBI_ON : (i === 0 ? t.terracotta : t.inkFaint),
              fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 16,
              transition: 'all 0.4s',
            }}>{i === 0 && phase === 'sealed' ? <IcCheck size={16} stroke={2.4} /> : '?'}</div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted }}>
          you · {r.spots - 1} unknown {r.spots - 1 === 1 ? 'guest' : 'guests'}
        </div>
      </div>

      {/* CTA */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 36px', background: `linear-gradient(180deg, ${t.bg}00, ${t.bg} 30%)` }}>
        {phase === 'sealed' ? (
          <button onClick={() => nav('checkin')}
            style={{ width: '100%', padding: '18px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
            Preview the check-in <IcArrowR size={15} stroke={2} />
          </button>
        ) : (
          <button onClick={confirm} disabled={phase === 'sealing'}
            style={{ width: '100%', padding: '18px', borderRadius: 999, border: 'none',
              background: phase === 'sealing' ? t.terracotta : t.ink, color: t.paper,
              fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer',
              display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10,
              boxShadow: `0 14px 32px -10px ${t.ink}`,
              transition: 'background 0.4s' }}>
            {phase === 'sealing' ? <>Sealing… <SpinDot t={t} /></> : <>Yes, save my seat <IcLock size={15} stroke={2.2} /></>}
          </button>
        )}
      </div>
    </div>
  );
}

const SpinDot = ({ t }) => (
  <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#fff', animation: 'orbi-pulse 1s infinite' }} />
);

function Particles({ t, active }) {
  // Slow drifting amber motes
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', opacity: active ? 0.9 : 0.3, transition: 'opacity 1s' }}>
      {Array.from({ length: 12 }).map((_, i) => {
        const dur = 8 + (i % 5) * 2;
        return (
          <div key={i} style={{
            position: 'absolute',
            left: `${(i * 13) % 90 + 5}%`,
            top: `${(i * 17) % 80 + 10}%`,
            width: 3 + (i % 3), height: 3 + (i % 3),
            borderRadius: '50%',
            background: t.terracotta,
            opacity: 0.25 + (i % 4) * 0.08,
            animation: `orbi-drift ${dur}s ease-in-out infinite ${i * -0.7}s`,
            filter: 'blur(0.5px)',
          }} />
        );
      })}
    </div>
  );
}

// ─── Reveal — post-event ─────────────────────────────────────────────────
function RevealScreen({ t, dark, nav, state, setState }) {
  const event = { restaurant: 'Lilia', neighborhood: 'Williamsburg', date: 'Last night',
    attendees: [
      { name: 'You',    img: ORBI_IMAGES.p1, role: '' },
      { name: 'Naomi',  img: ORBI_IMAGES.p2, role: 'friend of a friend' },
      { name: 'Daniel', img: ORBI_IMAGES.p4, role: 'second cousin of Marcus' },
      { name: 'Iris',   img: ORBI_IMAGES.p6, role: 'your host' },
    ],
  };
  const [revealed, setRevealed] = uS(0);
  uE(() => {
    if (revealed < event.attendees.length) {
      const id = setTimeout(() => setRevealed(r => r + 1), revealed === 0 ? 600 : 700);
      return () => clearTimeout(id);
    }
  }, [revealed]);

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden' }}>
      <Particles t={t} active />
      {/* Header */}
      <div style={{ padding: '64px 24px 0', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted }}>
          {event.date} · {event.restaurant}
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 42, lineHeight: 1.0, color: t.ink, marginTop: 14, letterSpacing: -0.7 }}>
          here’s who<br/>showed up.
        </div>
      </div>

      {/* The reveal cards */}
      <div style={{ padding: '36px 28px 0', flex: 1, overflowY: 'auto', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {event.attendees.map((a, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 16px', background: t.paper, borderRadius: 16,
              boxShadow: `0 1px 0 ${t.hairline}, 0 12px 28px -16px rgba(42,31,25,0.25)`,
              opacity: i < revealed ? 1 : 0,
              transform: i < revealed ? 'translateY(0)' : 'translateY(8px)',
              transition: `all 0.7s ${ORBI_EASE.candle}`,
            }}>
              <Avatar src={a.img} size={52} ring ringColor={t.terracotta} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 24, color: t.ink, lineHeight: 1, letterSpacing: -0.3 }}>
                  {a.name}
                </div>
                {a.role && (
                  <div style={{ fontSize: 12.5, color: t.inkMuted, marginTop: 3, fontFamily: ORBI_TYPE.mono, letterSpacing: 0.3 }}>
                    {a.role}
                  </div>
                )}
              </div>
              {i === 0 && (
                <Pill color={t.terracotta} bg={t.vellum} style={{ fontFamily: ORBI_TYPE.sans }}>that’s you</Pill>
              )}
            </div>
          ))}
        </div>

        {revealed >= event.attendees.length && (
          <div style={{ marginTop: 26, padding: '22px 24px', background: t.surface, borderRadius: 16, textAlign: 'center', border: `1px solid ${t.hairline}`, animation: 'orbi-fadein 0.6s' }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.ink, lineHeight: 1.2, letterSpacing: -0.3 }}>
              How was it?
            </div>
            <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 8, marginBottom: 18, lineHeight: 1.5 }}>
              Add a photo from the table. No likes, no comments — just for the archive.
            </div>
            <button style={{ padding: '12px 22px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 13.5, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <IcCamera size={15} stroke={1.8} />
              Add a photo
            </button>
          </div>
        )}
      </div>

      {/* CTA */}
      <div style={{ padding: '16px 20px 36px', position: 'relative', zIndex: 3 }}>
        <button onClick={() => nav('connect')} disabled={revealed < event.attendees.length}
          style={{ width: '100%', padding: '18px', borderRadius: 999, border: 'none',
            background: revealed < event.attendees.length ? t.surface : t.ink,
            color: revealed < event.attendees.length ? t.inkMuted : t.paper,
            fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer',
            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
          Keep in touch with the table
          <IcArrowR size={16} stroke={2} />
        </button>
      </div>
    </div>
  );
}

// ─── Connect — suggestions ───────────────────────────────────────────────
const SEE_AGAIN = [
  "absolutely! i'd love to",
  "yes, i'd be interested",
  "i wouldn't be opposed",
  "i'd rather not see them again",
  "not sure, i don't remember them",
  "not sure, i didn't talk to them much",
];

function ConnectScreen(props) {
  const { t, nav, state, setState } = props;
  const feel = state.seeAgain || {};
  const people = state.connections;
  const toAsk = people.filter(c => feel[c.id] === undefined);
  const setFeel = (id, i) => setState(x => {
    const next = { ...(x.seeAgain || {}) };
    if (i === null) delete next[id]; else next[id] = i;
    return { ...x, seeAgain: next };
  });
  if (!toAsk.length) return <ConnectPick {...props} />;
  const c = toAsk[0];
  const step = people.length - toAsk.length + 1;
  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '60px 24px 0' }}>
        <button onClick={() => step > 1 ? setFeel(people[step - 2].id, null) : nav('reveal')} style={{ background: 'none', border: 'none', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 14, cursor: 'pointer', marginBottom: 18, padding: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <IcChevL size={14} /> back
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted }}>
          <span>we learn who you want to see again</span><span>{step} of {people.length}</span>
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 10 }}>
          {people.map((p, i) => <div key={p.id} style={{ flex: 1, height: 3, borderRadius: 3, background: i < step ? t.terracotta : t.divider }} />)}
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 34, lineHeight: 1.05, marginTop: 26, letterSpacing: -0.5 }}>
          how would you feel about hanging with {c.name.split(' ')[0]} again?
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 18 }}>
          <Avatar src={c.img} size={44} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{c.name}</div>
            <div style={{ fontSize: 12, color: t.inkMuted }}>{c.context}</div>
          </div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: 'auto', padding: '22px 24px 36px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {SEE_AGAIN.map((f, i) => (
          <button key={f} onClick={() => setFeel(c.id, i)} style={{
            padding: '15px 16px', borderRadius: 16, textAlign: 'left', cursor: 'pointer',
            fontFamily: ORBI_TYPE.sans, fontSize: 14, fontWeight: i === 0 ? 600 : 400,
            border: i === 0 ? 'none' : `1px solid ${t.divider}`,
            background: i === 0 ? t.terracotta : 'transparent', color: i === 0 ? ORBI_ON : t.ink,
          }}>{f}</button>
        ))}
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted, textAlign: 'center', marginTop: 8 }}>only you see this. never them.</div>
      </div>
    </div>
  );
}

function ConnectPick({ t, dark, nav, state, setState }) {
  const [picked, setPicked] = uS({});
  const toggle = (id) => setPicked(p => ({ ...p, [id]: !p[id] }));
  const feel = state.seeAgain || {};
  const again = state.connections.filter(c => (feel[c.id] ?? 99) < 3);
  const skipped = state.connections.length - again.length;

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative' }}>
      {/* Header */}
      <div style={{ padding: '60px 24px 24px' }}>
        <button onClick={() => setState(x => ({ ...x, seeAgain: {} }))} style={{ background: 'none', border: 'none', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 14, cursor: 'pointer', marginBottom: 18, padding: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <IcChevL size={14} /> change my answers
        </button>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted }}>
          the morning after
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1.0, color: t.ink, marginTop: 8, letterSpacing: -0.6 }}>
          {again.length ? <>would you like to add<br/>them to your orbit?</> : <>nobody to keep<br/>this time.</>}
        </div>
        <div style={{ marginTop: 14, fontSize: 14, color: t.inkSoft, lineHeight: 1.5 }}>
          The ones you said you’d see again. If they pick you back, you’re connected.{skipped ? ` ${skipped} you’d rather skip — they won’t see a thing.` : ''}
        </div>
      </div>

      {/* Connections list */}
      <div style={{ padding: '0 24px 200px', flex: 1, overflowY: 'auto' }}>
        {again.map(c => (
          <div key={c.id} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '16px 0', borderBottom: `1px solid ${t.hairline}`,
          }}>
            <Avatar src={c.img} size={56} />
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.ink, lineHeight: 1.1, letterSpacing: -0.3 }}>
                {c.name}
              </div>
              <div style={{ fontSize: 12.5, color: t.inkSoft, marginTop: 3, lineHeight: 1.4 }}>
                <span style={{ color: t.inkMuted }}>you said: {SEE_AGAIN[feel[c.id]]}</span>
              </div>
            </div>
            <button onClick={() => toggle(c.id)}
              style={{
                width: 40, height: 40, borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: picked[c.id] ? t.terracotta : 'transparent',
                color: picked[c.id] ? ORBI_ON : t.inkSoft,
                boxShadow: picked[c.id] ? 'none' : `inset 0 0 0 1.5px ${t.divider}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.2s',
              }}>
              {picked[c.id] ? <IcCheck size={18} stroke={2.4} /> : <IcPlus size={18} stroke={2} />}
            </button>
          </div>
        ))}

        <div style={{ marginTop: 28, padding: '18px 18px', background: t.surface, borderRadius: 14, fontSize: 12.5, color: t.inkSoft, lineHeight: 1.5, border: `1px solid ${t.hairline}`, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <IcLock size={16} color={t.olive} />
          <div>
            Only mutuals see each other. If they don’t pick you back, nothing happens — not a notification, not a trace.
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '16px 20px 36px', background: `linear-gradient(180deg, ${t.bg}00, ${t.bg} 30%)` }}>
        <button onClick={() => nav('home')}
          style={{ width: '100%', padding: '18px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>
          {Object.values(picked).filter(Boolean).length > 0
            ? `Keep ${Object.values(picked).filter(Boolean).length} in your orbit`
            : 'Maybe next time'}
        </button>
      </div>
    </div>
  );
}

// ─── Photos archive · Memories ───────────────────────────────────────────
function PhotosScreen({ t, dark, nav, state, setState, defaultFilter = null }) {
  const [filter, setFilter] = uS(defaultFilter || { kind: null, value: null, label: null });
  const [filterType, setFilterType] = uS('restaurant');
  const events = state.pastEvents;

  const filtered = !filter.kind ? events : events.filter(e => {
    if (filter.kind === 'restaurant')   return e.restaurant === filter.value;
    if (filter.kind === 'occasion')     return e.occasion === filter.value;
    if (filter.kind === 'neighborhood') return e.neighborhood === filter.value;
    if (filter.kind === 'person')       return e.attendees.some(a => a.id === filter.value);
    return true;
  });

  const restaurants   = [...new Set(events.map(e => e.restaurant))];
  const occasions     = [...new Set(events.map(e => e.occasion))];
  const neighborhoods = [...new Set(events.map(e => e.neighborhood))];
  const peopleMap = new Map();
  events.forEach(e => e.attendees.forEach(a => {
    if (a.visible && !peopleMap.has(a.id)) peopleMap.set(a.id, a);
  }));
  const people = [...peopleMap.values()];

  const applyFilter = (kind, value, label) => setFilter({ kind, value, label });
  const clear = () => setFilter({ kind: null, value: null, label: null });

  if (!events.length) return <MemoriesEmpty t={t} nav={nav} />;

  const filterTypes = [
    { id: 'restaurant',   label: 'restaurants',   count: restaurants.length },
    { id: 'person',       label: 'people',        count: people.length },
    { id: 'occasion',     label: 'occasions',     count: occasions.length },
    { id: 'neighborhood', label: 'neighborhoods', count: neighborhoods.length },
  ];

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '64px 20px 0', flexShrink: 0 }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>
          the wall · what’s been on the table
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 42, lineHeight: 1, color: t.ink, letterSpacing: -0.8 }}>
          memories<br/>from the city.
        </div>
        <div style={{ marginTop: 12, fontSize: 13.5, color: t.inkSoft, maxWidth: 300, lineHeight: 1.45 }}>
          {events.length} dinners that actually happened. No likes. No comments. People you can see only if they said yes.
        </div>
      </div>

      {/* Filter system */}
      <div style={{ flexShrink: 0, marginTop: 22 }}>
        {filter.kind ? (
          <div style={{ padding: '0 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: t.ink, color: t.paper, borderRadius: 12 }}>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.2, textTransform: 'uppercase', opacity: 0.6 }}>
                {filter.kind === 'person' ? 'with' : filter.kind === 'restaurant' ? 'at' : filter.kind === 'neighborhood' ? 'in' : 'for'}
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, lineHeight: 1, letterSpacing: -0.2, flex: 1 }}>
                {filter.label}
              </div>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, opacity: 0.6 }}>
                {filtered.length} {filtered.length === 1 ? 'dinner' : 'dinners'}
              </div>
              <button onClick={clear} style={{ width: 26, height: 26, borderRadius: '50%', border: 'none', background: 'rgba(255,255,255,0.12)', color: t.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <IcX size={13} />
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Filter TYPE selector */}
            <div style={{ padding: '0 20px 12px' }}>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 8 }}>
                filter by
              </div>
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
                {filterTypes.map(ft => (
                  <button key={ft.id} onClick={() => setFilterType(ft.id)}
                    style={{
                      padding: '8px 14px', borderRadius: 10, cursor: 'pointer',
                      background: filterType === ft.id ? t.ink : t.paper,
                      color: filterType === ft.id ? t.paper : t.inkSoft,
                      fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 500, letterSpacing: -0.1,
                      display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', flexShrink: 0,
                      border: filterType === ft.id ? 'none' : '1px solid ' + t.divider,
                    }}>
                    {ft.label}
                    <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, opacity: 0.55, letterSpacing: 0.3 }}>
                      {ft.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            {/* Chips for the chosen filter type */}
            <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
              <div style={{ display: 'flex', gap: 8, padding: '0 20px 4px', width: 'max-content', alignItems: 'center' }}>
                {filterType === 'restaurant' && restaurants.map(r => (
                  <Chip key={r} t={t} onClick={() => applyFilter('restaurant', r, r)}>{r}</Chip>
                ))}
                {filterType === 'occasion' && occasions.map(o => (
                  <Chip key={o} t={t} onClick={() => applyFilter('occasion', o, o)}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: (ORBI_OCCASIONS.find(x => x.label === o) || { dot: t.terracotta }).dot, display: 'inline-block', marginRight: 6 }} />
                    {o}
                  </Chip>
                ))}
                {filterType === 'neighborhood' && neighborhoods.map(n => (
                  <Chip key={n} t={t} onClick={() => applyFilter('neighborhood', n, n)}>{n}</Chip>
                ))}
                {filterType === 'person' && people.map(p => (
                  <button key={p.id} onClick={() => applyFilter('person', p.id, p.name)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '5px 12px 5px 5px', borderRadius: 999, whiteSpace: 'nowrap',
                      border: '1px solid ' + t.divider, background: t.paper, color: t.inkSoft,
                      fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer', flexShrink: 0,
                    }}>
                    <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'url(' + p.img + ') center/cover' }} />
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Photo cards */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 120px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: t.inkMuted }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.ink, marginBottom: 6 }}>
              nothing here yet.
            </div>
            <div style={{ fontSize: 13 }}>Try a different filter, or clear it to see everything.</div>
          </div>
        ) : (
          filtered.map(e => (
            <MemoryCard key={e.id} e={e} t={t} onTagTap={(kind, value, label) => { setFilterType(kind); applyFilter(kind, value, label); }} />
          ))
        )}
        {filtered.length > 0 && !filter.kind && (
          <div style={{ textAlign: 'center', padding: '20px 0 8px', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', color: t.inkMuted, fontSize: 16 }}>
            · · ·
          </div>
        )}
      </div>
    </div>
  );
}

function Divider({ t }) {
  return <div style={{ width: 1, height: 20, background: t.divider, flexShrink: 0 }} />;
}

function ChipGroup({ t, label, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
      <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, color: t.inkMuted, letterSpacing: 1.2, textTransform: 'uppercase', padding: '0 4px' }}>{label}</span>
      <div style={{ display: 'flex', gap: 6 }}>{children}</div>
    </div>
  );
}

function Chip({ t, onClick, children, active }) {
  return (
    <button onClick={onClick}
      style={{
        padding: '7px 13px', borderRadius: 999, whiteSpace: 'nowrap',
        border: `1px solid ${active ? t.ink : t.divider}`,
        background: active ? t.ink : t.paper,
        color: active ? t.paper : t.inkSoft,
        fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
        flexShrink: 0,
      }}>{children}</button>
  );
}

// A stylized "selfie at the table" composition — guaranteed to look like a selfie
// even if external imagery doesn't load. Three overlapping avatars over a warm
// candle-lit background.
function SelfieComposition({ avatars, t }) {
  const portraits = avatars.filter(a => a.visible).slice(0, 4);
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {/* Warm candle-lit background */}
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 65%, ${t.gold}DD 0%, ${t.ember}AA 35%, ${t.ink} 90%)` }} />
      {/* Soft bokeh dots */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.5 }}>
        {[
          { x: '15%', y: '25%', s: 28 }, { x: '78%', y: '18%', s: 22 },
          { x: '88%', y: '60%', s: 36 }, { x: '8%',  y: '70%', s: 30 },
          { x: '55%', y: '12%', s: 18 }, { x: '32%', y: '78%', s: 24 },
        ].map((b, i) => (
          <div key={i} style={{
            position: 'absolute', left: b.x, top: b.y, width: b.s, height: b.s,
            borderRadius: '50%', background: t.gold,
            opacity: 0.35, filter: 'blur(7px)',
          }} />
        ))}
      </div>
      {/* Selfie arrangement — avatars leaning in toward camera */}
      <div style={{ position: 'absolute', bottom: 60, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: -16 }}>
        {portraits.map((a, i) => {
          const isCenter = i === Math.floor(portraits.length / 2);
          const tilt = (i - (portraits.length - 1) / 2) * 6;
          const offsetY = isCenter ? 0 : Math.abs(i - (portraits.length - 1) / 2) * 8;
          const size = isCenter ? 130 : 110;
          return (
            <div key={a.id + i} style={{
              width: size, height: size, borderRadius: '50%',
              background: `url(${a.img}) center/cover`,
              boxShadow: `0 0 0 4px rgba(255,250,238,0.95), 0 12px 30px -8px rgba(0,0,0,0.55)`,
              transform: `rotate(${tilt}deg) translateY(${offsetY}px)`,
              marginLeft: i === 0 ? 0 : -22,
              flexShrink: 0,
              position: 'relative', zIndex: isCenter ? 3 : 2,
            }} />
          );
        })}
      </div>
      {/* Bottom caption — feels like a film stamp */}
      <div style={{ position: 'absolute', bottom: 18, left: 0, right: 0, textAlign: 'center', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: '#FFFAEE', letterSpacing: -0.3, textShadow: '0 2px 12px rgba(0,0,0,0.5)' }}>
        the whole table.
      </div>
    </div>
  );
}

function MemoryCard({ e, t, onTagTap }) {
  // First slide: a real "selfie photo" with the SVG composition as visual fallback
  // (renders underneath, shows through if the img fails to load).
  // Subsequent slides: the rest of the dinner's photos.
  const photoUrls = e.photos || [e.cover];
  const selfiePhoto = photoUrls[0]; // first photo is the selfie
  const restPhotos = photoUrls.slice(1);
  const slides = [
    { kind: 'selfie', src: selfiePhoto },
    ...restPhotos.map(p => ({ kind: 'photo', src: p })),
  ];
  const [idx, setIdx] = uS(0);
  const [paused, setPaused] = uS(false);
  const go = (n) => setIdx(((n % slides.length) + slides.length) % slides.length);

  uE(() => {
    if (paused) return;
    const dur = 3200;
    const id = setTimeout(() => go(idx + 1), dur);
    return () => clearTimeout(id);
  }, [idx, paused, slides.length]);

  return (
    <div style={{
      background: t.paper, borderRadius: 18, overflow: 'hidden',
      marginBottom: 22,
      boxShadow: `0 1px 0 ${t.hairline}, 0 14px 32px -18px rgba(42,31,25,0.25)`,
    }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div style={{ position: 'relative', height: 340, background: t.surface }}>
        {slides.map((s, i) => (
          <div key={i} style={{ position: 'absolute', inset: 0, opacity: i === idx ? 1 : 0, transition: 'opacity 0.45s ease' }}>
            {s.kind === 'selfie' ? (
              <>
                {/* SVG fallback underneath */}
                <SelfieComposition avatars={e.attendees} t={t} />
                {/* Real photo on top — if it loads, covers the SVG; if it errors, SVG shows through */}
                <img src={s.src} alt=""
                  onError={(ev) => { ev.currentTarget.style.display = 'none'; }}
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </>
            ) : (
              <div style={{ position: 'absolute', inset: 0, background: `url(${s.src}) center/cover` }} />
            )}
          </div>
        ))}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,12,6,0.32) 0%, rgba(20,12,6,0) 25%, rgba(20,12,6,0) 55%, rgba(20,12,6,0.82) 100%)', pointerEvents: 'none' }} />

        <div style={{ position: 'absolute', top: 10, left: 12, right: 12, display: 'flex', gap: 4, zIndex: 3, pointerEvents: 'none' }}>
          {slides.map((_, i) => (
            <div key={i} style={{ flex: 1, height: 2.5, borderRadius: 2, background: 'rgba(255,250,238,0.35)', overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: i < idx ? '100%' : i === idx ? '100%' : '0%',
                background: '#FFFAEE',
                transition: i === idx ? 'width 3.2s linear' : 'width 0.2s',
              }} />
            </div>
          ))}
        </div>

        <button onClick={(ev) => { ev.stopPropagation(); go(idx - 1); }}
          aria-label="previous"
          style={{
            position: 'absolute', top: '50%', left: 10, transform: 'translateY(-50%)',
            width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer',
            background: 'rgba(255,250,238,0.18)', backdropFilter: 'blur(6px)', color: '#FFFAEE',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 4,
          }}>
          <IcChevL size={18} stroke={2} />
        </button>
        <button onClick={(ev) => { ev.stopPropagation(); go(idx + 1); }}
          aria-label="next"
          style={{
            position: 'absolute', top: '50%', right: 10, transform: 'translateY(-50%)',
            width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer',
            background: 'rgba(255,250,238,0.18)', backdropFilter: 'blur(6px)', color: '#FFFAEE',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 4,
          }}>
          <IcChevR size={18} stroke={2} />
        </button>

        <div style={{ position: 'absolute', top: 26, left: 14, right: 14, display: 'flex', gap: 6, flexWrap: 'wrap', zIndex: 2 }}>
          <button onClick={(ev) => { ev.stopPropagation(); onTagTap('restaurant', e.restaurant, e.restaurant); }}
            style={{
              padding: '6px 12px', borderRadius: 999, border: 'none', cursor: 'pointer',
              background: 'rgba(20,12,6,0.5)', backdropFilter: 'blur(10px)', color: '#fff',
              fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500, letterSpacing: 0.1,
              display: 'inline-flex', alignItems: 'center', gap: 6,
            }}>
            <IcPin size={11} stroke={1.8} />
            {e.restaurant} · {e.neighborhood}
          </button>
        </div>

        <div style={{ position: 'absolute', bottom: 60, left: 16, right: 16, color: '#fff', zIndex: 2 }}>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', opacity: 0.85, marginBottom: 4 }}>
            {e.date}
          </div>
          <button onClick={() => onTagTap('occasion', e.occasion, e.occasion)}
            style={{ background: 'none', border: 'none', padding: 0, color: '#fff', cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, lineHeight: 1.0, letterSpacing: -0.4, textShadow: '0 2px 8px rgba(0,0,0,0.25)' }}>
              {e.occasion}
            </div>
          </button>
        </div>

        <div style={{ position: 'absolute', bottom: 14, left: 14, right: 14, display: 'flex', alignItems: 'center', zIndex: 2 }}>
          {e.attendees.map((a, i) => {
            const baseStyle = {
              width: 32, height: 32, borderRadius: '50%',
              boxShadow: `0 0 0 2px ${t.paper}, 0 2px 6px rgba(0,0,0,0.25)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            };
            if (a.visible) {
              return (
                <button key={a.id + i} onClick={(ev) => { ev.stopPropagation(); onTagTap('person', a.id, a.name); }}
                  title={a.name}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', marginLeft: i === 0 ? 0 : -10 }}>
                  <div style={{ ...baseStyle, background: `url(${a.img}) center/cover` }} />
                </button>
              );
            }
            return (
              <div key={'anon' + i} title="this person preferred to stay off the wall"
                style={{ ...baseStyle, marginLeft: i === 0 ? 0 : -10, background: t.vellum, border: `1px dashed ${t.gold}`, color: t.gold, cursor: 'default' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="11" width="14" height="9" rx="2"/>
                  <path d="M8 11V8a4 4 0 018 0v3"/>
                </svg>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ padding: '14px 18px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 16, color: t.inkSoft, letterSpacing: -0.1 }}>
          {(() => {
            const seen = e.attendees.filter(a => a.visible).length;
            const total = e.attendees.length;
            if (seen === total) return `${total} at the table`;
            if (seen === 0) return `${total} at the table · all chose privacy`;
            return `${total} at the table · ${total - seen} chose privacy`;
          })()}
        </div>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.inkMuted, letterSpacing: 0.6, textTransform: 'uppercase' }}>
          {idx + 1} / {slides.length}
        </div>
      </div>
    </div>
  );
}

function MemoriesEmpty({ t, nav }) {
  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '64px 20px 0' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>
          the wall
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 42, lineHeight: 1, color: t.ink, letterSpacing: -0.8 }}>
          memories<br/>from the city.
        </div>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px 120px', textAlign: 'center' }}>
        <div style={{ position: 'relative', width: 180, height: 130, marginBottom: 28 }}>
          {[2, 1, 0].map(i => (
            <div key={i} style={{
              position: 'absolute', inset: 0,
              background: i === 0 ? t.paper : t.surface,
              border: `1px solid ${t.hairline}`,
              borderRadius: 8,
              transform: `rotate(${(i - 1) * 3}deg) translateY(${i * -4}px)`,
              boxShadow: i === 0 ? `0 8px 20px -8px rgba(42,31,25,0.2)` : `0 4px 12px -8px rgba(42,31,25,0.12)`,
            }} />
          ))}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <IcCamera size={28} color={t.inkFaint} stroke={1.4} />
          </div>
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 32, color: t.ink, letterSpacing: -0.5, lineHeight: 1.0 }}>
          The wall is warming up.
        </div>
        <div style={{ marginTop: 10, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 19, color: t.terracotta, lineHeight: 1.3 }}>
          First dinners go here.
        </div>
        <div style={{ marginTop: 16, fontSize: 13.5, color: t.inkSoft, lineHeight: 1.55, maxWidth: 280 }}>
          Once the city starts gathering through ORBI, photos from real tables show up here — with faces only when people say it’s okay.
        </div>
        <button onClick={() => nav('home')}
          style={{ marginTop: 28, padding: '14px 24px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 14, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          See who’s setting the table <IcArrowR size={14} stroke={2} />
        </button>
      </div>
    </div>
  );
}

// ─── Profile ─────────────────────────────────────────────────────────────
function ProfileScreen({ t, dark, nav, state, setState }) {
  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, overflowY: 'auto' }}>
      <div style={{ padding: '64px 24px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar src={ORBI_IMAGES.p1} size={68} ring ringColor={t.terracotta} />
          <div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 32, lineHeight: 1, color: t.ink, letterSpacing: -0.4 }}>
              Alex Vassallo
            </div>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: t.inkMuted, marginTop: 6 }}>
              Carroll Gardens · since June
            </div>
          </div>
        </div>

        {/* Stats — quiet, editorial */}
        <div style={{ marginTop: 26, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <Stat t={t} v="14" k="dinners" />
          <Stat t={t} v="3" k="hosted" />
          <Stat t={t} v="22" k="in orbit" />
        </div>

        {/* Bio */}
        <div style={{ marginTop: 26, padding: '16px 18px', background: t.paper, borderRadius: 14, border: `1px solid ${t.hairline}` }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, color: t.ink, lineHeight: 1.5 }}>
            “Always open to a Wednesday dinner. Prefers wine bars to clubs. Will travel for handmade pasta.”
          </div>
        </div>
      </div>

      {/* Sections */}
      <div style={{ padding: '24px 20px 120px' }}>
        <Section t={t} title="your tables">
          <Row t={t} icon={<IcCalendar size={18} color={t.ember} />} title="upcoming" detail="2" />
          <Row t={t} icon={<IcSeatF size={18} color={t.olive} />} title="hosting" detail="1" />
          <Row t={t} icon={<IcGrid size={18} color={t.gold} />} title="past" detail="14" />
        </Section>
        <Section t={t} title="your orbit">
          <Row t={t} icon={<IcOrbit size={18} color={t.ink} />} title="in your orbit" detail="22 people" />
          <Row t={t} icon={<IcCircleF size={14} color={t.terracotta} />} title="invite from outside" detail="3 left" />
        </Section>
        <Section t={t} title="quiet hours">
          <Row t={t} icon={<IcMoonF size={16} color={t.inkSoft} />} title="don't ping me" detail="11pm – 8am" />
          <button onClick={() => nav('settings')}
            style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', padding: '14px 16px', background: 'none', border: 'none', borderBottom: `1px solid ${t.hairline}`, cursor: 'pointer', textAlign: 'left' }}>
            <div style={{ width: 28, display: 'flex', justifyContent: 'center' }}><IcSettings size={18} color={t.inkSoft} /></div>
            <div style={{ flex: 1, fontSize: 14.5, color: t.ink }}>settings</div>
            <IcChevR size={14} color={t.inkFaint} />
          </button>
        </Section>
      </div>
    </div>
  );
}

const Stat = ({ t, v, k }) => (
  <div style={{ background: t.paper, padding: '14px 12px', borderRadius: 14, textAlign: 'center', border: `1px solid ${t.hairline}` }}>
    <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, color: t.ink, lineHeight: 1, letterSpacing: -0.4 }}>{v}</div>
    <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted, marginTop: 6 }}>{k}</div>
  </div>
);
const Section = ({ t, title, children }) => (
  <div style={{ marginTop: 22 }}>
    <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, padding: '0 6px 8px' }}>{title}</div>
    <div style={{ background: t.paper, borderRadius: 14, overflow: 'hidden', border: `1px solid ${t.hairline}` }}>{children}</div>
  </div>
);
const Row = ({ t, icon, title, detail }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderBottom: `1px solid ${t.hairline}` }}>
    <div style={{ width: 28, display: 'flex', justifyContent: 'center' }}>{icon}</div>
    <div style={{ flex: 1, fontSize: 14.5, color: t.ink }}>{title}</div>
    {detail && <div style={{ fontSize: 13, color: t.inkMuted, fontFamily: ORBI_TYPE.mono, letterSpacing: 0.3 }}>{detail}</div>}
    <IcChevR size={14} color={t.inkFaint} />
  </div>
);

// ─── Notifications ───────────────────────────────────────────────────────
function NotificationsScreen({ t, dark, nav, state, setState }) {
  const notifs = [
    { kind: 'reminder', mins: 5, head: 'Tonight at 7:30', body: 'Estela. You don’t know who else. We promise to keep it that way.', icon: 'flame' },
    { kind: 'rsvp',     mins: 47, head: 'Your seat is held', body: 'Sailor confirmed your Saturday brunch. Get there a few minutes early.', icon: 'seat' },
    { kind: 'reveal',   mins: 60*16, head: 'Your table is ready to remember', body: 'Tap to see who you sat with at Lilia last night.', icon: 'sparkle' },
    { kind: 'invite',   mins: 60*24, head: 'Marcus opened a table', body: 'Sailor, Saturday 1pm · brunch with no agenda. 4 seats open.', icon: 'circle' },
    { kind: 'system',   mins: 60*48, head: 'A quiet week', body: 'No new tables in your orbit. Sometimes that’s the point.', icon: 'moon' },
  ];
  const iconFor = (k) => ({
    flame:   <IcFlameF size={18} color={t.ember} />,
    seat:    <IcSeatF size={18} color={t.olive} />,
    sparkle: <IcSparkleF size={18} color={t.gold} />,
    circle:  <IcCircleF size={14} color={t.terracotta} />,
    moon:    <IcMoonF size={16} color={t.inkSoft} />,
  })[k];

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, overflowY: 'auto' }}>
      <div style={{ padding: '64px 24px 0' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted }}>
          quiet pings
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 42, lineHeight: 1, color: t.ink, letterSpacing: -0.8, marginTop: 4 }}>
          the few things<br/>worth telling you.
        </div>
      </div>

      <div style={{ padding: '28px 20px 120px' }}>
        {notifs.map((n, i) => (
          <div key={i} style={{
            display: 'flex', gap: 14, padding: '16px 16px',
            background: t.paper, borderRadius: 14, marginBottom: 10,
            border: `1px solid ${t.hairline}`,
          }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: t.surface, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {iconFor(n.icon)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 }}>
                <div style={{ fontSize: 14.5, color: t.ink, fontWeight: 500, letterSpacing: -0.2 }}>{n.head}</div>
                <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: t.inkMuted, letterSpacing: 0.4 }}>
                  {n.mins < 60 ? `${n.mins}m` : n.mins < 60*24 ? `${Math.round(n.mins/60)}h` : `${Math.round(n.mins/60/24)}d`}
                </div>
              </div>
              <div style={{ fontSize: 13.5, color: t.inkSoft, lineHeight: 1.45 }}>{n.body}</div>
            </div>
          </div>
        ))}

        <div style={{ marginTop: 24, padding: '18px', background: t.vellum, borderRadius: 14, textAlign: 'center' }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, color: t.ink, lineHeight: 1.3 }}>
            we don’t buzz. we whisper.
          </div>
          <div style={{ fontSize: 12, color: t.inkSoft, marginTop: 6 }}>
            ORBI sends fewer than 4 notifications a week, on purpose.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Empty state (when navigating to it directly) ────────────────────────
function EmptyScreen({ t, nav }) {
  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 32px 120px', textAlign: 'center' }}>
      <div style={{ width: 96, height: 96, borderRadius: '50%', border: `1.5px dashed ${t.inkFaint}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 26 }}>
        <IcChair size={40} color={t.inkFaint} stroke={1.4} />
      </div>
      <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 36, color: t.ink, letterSpacing: -0.5, lineHeight: 1.05 }}>
        Nobody’s made a plan.
      </div>
      <div style={{ marginTop: 14, fontSize: 14.5, color: t.inkSoft, lineHeight: 1.55, maxWidth: 280 }}>
        Your orbit is quiet right now. Be the one to make it less so — open a plan and someone will join.
      </div>
      <button onClick={() => nav('create')} style={{ marginTop: 28, padding: '16px 28px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 14.5, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        Open the first table <IcArrowR size={14} stroke={2} />
      </button>
    </div>
  );
}

// ─── Check-in — arriving at the restaurant ──────────────────────────────
function CheckInScreen({ t, dark, nav, state, setState }) {
  const r = state.reservations.find(x => x.id === state.selectedId) || state.reservations[0];
  const [phase, setPhase] = uS('arriving'); // arriving → scanning → checked
  const arrivedCount = phase === 'checked' ? r.taken : Math.max(0, r.taken - 1);

  const checkIn = () => {
    setPhase('scanning');
    setTimeout(() => setPhase('checked'), 1600);
  };

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden' }}>
      {/* Restaurant photo background, dim */}
      <div style={{ position: 'absolute', inset: 0, background: `url(${r.img}) center/cover` }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(15,11,8,0.55) 0%, rgba(15,11,8,0.35) 30%, ${t.bg} 65%, ${t.bg} 100%)` }} />

      {/* Top bar */}
      <div style={{ position: 'absolute', top: 56, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', zIndex: 5 }}>
        <button onClick={() => nav('home')} style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', background: 'rgba(15,11,8,0.4)', backdropFilter: 'blur(10px)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <IcChevL size={20} />
        </button>
        <div style={{ padding: '8px 14px', borderRadius: 999, background: 'rgba(15,11,8,0.4)', backdropFilter: 'blur(10px)', color: '#fff', fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#5FBF7E', boxShadow: '0 0 8px #5FBF7E', animation: 'orbi-pulse 2s infinite' }} />
          you’re here
        </div>
      </div>

      {/* Header copy over the photo */}
      <div style={{ position: 'absolute', top: 140, left: 28, right: 28, color: '#fff', zIndex: 4, textShadow: '0 2px 14px rgba(0,0,0,0.45)' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', opacity: 0.85, marginBottom: 6 }}>
          {r.dateLabel} · {r.time} · step inside
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 52, lineHeight: 0.95, letterSpacing: -1 }}>
          {r.restaurant}.
        </div>
        <div style={{ marginTop: 8, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.vellum, opacity: 0.95 }}>
          the table is on your name.
        </div>
      </div>

      {/* The check-in panel — bottom card */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 36px' }}>
        <div style={{
          background: t.paper, borderRadius: 22, padding: '22px 22px 20px',
          boxShadow: `0 24px 56px -16px rgba(42,31,25,0.45), 0 1px 0 ${t.hairline}`,
          backgroundImage: `linear-gradient(135deg, ${t.paper}, ${t.surface})`,
          position: 'relative',
        }}>
          {/* Status badge — small dot row at top corner */}
          <div style={{ position: 'absolute', top: 18, right: 18, display: 'flex', alignItems: 'center', gap: 5 }}>
            {Array.from({ length: r.spots }).map((_, i) => (
              <div key={i} style={{
                width: 8, height: 8, borderRadius: '50%',
                background: i < arrivedCount ? t.terracotta : 'transparent',
                border: `1.5px solid ${i < arrivedCount ? t.terracotta : t.inkFaint}`,
                transition: 'all 0.5s',
              }} />
            ))}
          </div>

          {phase === 'arriving' && (
            <>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 8 }}>
                ready when you are
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, lineHeight: 1.05, color: t.ink, letterSpacing: -0.4 }}>
                Walk in. Tell them<br/>
                <span style={{ color: t.terracotta }}>"I’m with ORBI."</span>
              </div>
              <div style={{ marginTop: 14, fontSize: 13.5, color: t.inkSoft, lineHeight: 1.5 }}>
                {arrivedCount > 0
                  ? `${arrivedCount} of ${r.spots} ${arrivedCount === 1 ? 'has' : 'have'} arrived. Still no names — they’re inside, you’ll see them in a moment.`
                  : `You’re the first. Pick a seat that feels right.`}
              </div>
              {/* Inline help */}
              <div style={{ marginTop: 18, padding: '12px 14px', background: t.vellum, borderRadius: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
                <IcPin size={16} color={t.ember} />
                <div style={{ fontSize: 12.5, color: t.inkSoft, lineHeight: 1.4 }}>
                  {r.restaurant}, {r.neighborhood} · host: <span style={{ color: t.ink, fontFamily: ORBI_TYPE.display, fontStyle: 'italic' }}>{r.host.name}</span>
                </div>
              </div>
              <button onClick={checkIn}
                style={{ marginTop: 18, width: '100%', padding: '18px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, boxShadow: `0 14px 32px -10px ${t.ink}` }}>
                I’m at the door <IcUnlock size={15} stroke={2.2} />
              </button>
            </>
          )}

          {phase === 'scanning' && (
            <div style={{ padding: '8px 0 6px', textAlign: 'center' }}>
              <div style={{ position: 'relative', width: 64, height: 64, margin: '0 auto 18px' }}>
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${t.terracotta}`, animation: 'orbi-pulse-ring 1.4s infinite' }} />
                <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', background: t.terracotta, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ORBI_ON }}>
                  <IcCheck size={22} stroke={2.4} />
                </div>
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.ink, letterSpacing: -0.3 }}>
                Letting the table know…
              </div>
              <div style={{ marginTop: 8, fontSize: 12.5, color: t.inkSoft, fontFamily: ORBI_TYPE.mono, letterSpacing: 0.4 }}>
                no names sent. just a quiet ping.
              </div>
            </div>
          )}

          {phase === 'checked' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: t.terracotta, color: ORBI_ON, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <IcCheck size={18} stroke={2.6} />
                </div>
                <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted }}>
                  checked in · 7:31pm
                </div>
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, lineHeight: 1.05, color: t.ink, letterSpacing: -0.4 }}>
                You’re in. The rest are<br/>
                <span style={{ color: t.terracotta }}>almost here.</span>
              </div>
              <div style={{ marginTop: 14, fontSize: 13.5, color: t.inkSoft, lineHeight: 1.5 }}>
                We’ll surface everyone’s name once the table is whole. Put your phone face-down. That’s the whole rule.
              </div>
              <div style={{ marginTop: 18, padding: '14px 16px', background: t.vellum, borderRadius: 10, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <IcMoonF size={16} color={t.ember} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, color: t.ink, fontWeight: 500, marginBottom: 2 }}>quiet mode is on</div>
                  <div style={{ fontSize: 12, color: t.inkSoft, lineHeight: 1.4 }}>
                    no pings until tomorrow morning, when the reveal opens.
                  </div>
                </div>
              </div>
              <button onClick={() => nav('home')}
                style={{ marginTop: 18, width: '100%', padding: '16px', borderRadius: 999, border: `1px solid ${t.divider}`, background: 'transparent', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 14, cursor: 'pointer' }}>
                Put the phone down
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Settings ─────────────────────────────────────────────────────────────
function SettingsScreen({ t, dark, nav, state, setState }) {
  const [s, setS] = uS(() => ({
    requestPerms: 'mutuals',          // 'everyone' | 'mutuals'
    photoPerms: 'orbit',              // 'everyone' | 'orbit'
    inSuggestions: true,
    noveltyFilter: true,
    defaultOccasions: { 'after-work': true, 'long lunch': true, 'a quiet night': true },
    notifs: { reminders: true, confirmations: true, suggestions: true, photos: false },
    blocked: [
      { id: 'b1', name: 'former coworker', img: ORBI_IMAGES.p3 },
      { id: 'b2', name: 'a noisy dinner guest', img: ORBI_IMAGES.p8 },
    ],
    showLeaveModal: false,
  }));
  const upd = (k, v) => setS(x => ({ ...x, [k]: v }));
  const updN = (k, v) => setS(x => ({ ...x, notifs: { ...x.notifs, [k]: v } }));
  const updO = (k, v) => setS(x => ({ ...x, defaultOccasions: { ...x.defaultOccasions, [k]: v } }));
  const unblock = (id) => setS(x => ({ ...x, blocked: x.blocked.filter(b => b.id !== id) }));

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative' }}>
      {/* Top bar */}
      <div style={{ padding: '60px 20px 0', display: 'flex', alignItems: 'center', gap: 14 }}>
        <button onClick={() => nav('profile')} style={{ background: 'none', border: 'none', color: t.inkSoft, cursor: 'pointer', padding: 6, marginLeft: -6, display: 'flex', alignItems: 'center', gap: 6, fontFamily: ORBI_TYPE.sans, fontSize: 14 }}>
          <IcChevL size={16} />
        </button>
        <div style={{ flex: 1 }} />
      </div>
      <div style={{ padding: '4px 24px 8px' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>
          settings
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1.0, color: t.ink, letterSpacing: -0.6 }}>
          how ORBI<br/>knows you.
        </div>
      </div>

      {/* Scroll body */}
      <div style={{ height: 'calc(100% - 168px)', overflowY: 'auto', padding: '18px 0 160px' }}>
        {/* ── Privacy ───────────────────────────────────────────── */}
        <SetGroup t={t} kicker="privacy" title="what's yours">
          <SetRow t={t} title="who can ask to stay in your orbit"
            sub="connection requests"
            control={<Seg t={t} value={s.requestPerms} onChange={v => upd('requestPerms', v)}
              options={[{ value: 'everyone', label: 'everyone' }, { value: 'mutuals', label: 'mutuals of mutuals' }]} />} />
          <SetRow t={t} title="who sees your face"
            sub="your profile photo"
            control={<Seg t={t} value={s.photoPerms} onChange={v => upd('photoPerms', v)}
              options={[{ value: 'everyone', label: 'everyone' }, { value: 'orbit', label: 'people in your orbit' }]} />} />
          <SetRow t={t} title="appear in suggestions after dinners"
            sub="when others choose who to keep from a table"
            control={<Toggle t={t} on={s.inSuggestions} onChange={v => upd('inSuggestions', v)} />}
            last />
        </SetGroup>

        {/* ── Blocked ──────────────────────────────────────────── */}
        <SetGroup t={t} kicker="off the wall" title="people you'd rather not see">
          {s.blocked.length === 0 ? (
            <div style={{ padding: '22px 18px', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, color: t.inkMuted, textAlign: 'center' }}>
              No one’s off the wall.
            </div>
          ) : (
            <>
              {s.blocked.map((b, i) => (
                <div key={b.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 18px', borderBottom: i < s.blocked.length - 1 ? `1px solid ${t.hairline}` : 'none' }}>
                  <Avatar src={b.img} size={40} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 18, color: t.ink, letterSpacing: -0.2, lineHeight: 1.1 }}>{b.name}</div>
                  </div>
                  <button onClick={() => unblock(b.id)} style={{
                    padding: '7px 14px', borderRadius: 999, border: `1px solid ${t.divider}`,
                    background: 'transparent', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
                  }}>let back in</button>
                </div>
              ))}
            </>
          )}
          <div style={{ padding: '12px 18px 16px', borderTop: s.blocked.length > 0 ? `1px solid ${t.hairline}` : 'none', fontSize: 11.5, color: t.inkMuted, lineHeight: 1.5, fontStyle: 'italic', fontFamily: ORBI_TYPE.display }}>
            their tables also disappear from your feed. quietly, without telling them.
          </div>
        </SetGroup>

        {/* ── Feed preferences ──────────────────────────────────── */}
        <SetGroup t={t} kicker="what you see" title="how the feed leans">
          <SetRow t={t} title="show me people I haven't met yet"
            sub="the novelty filter — pulls strangers to the top of your feed"
            control={<Toggle t={t} on={s.noveltyFilter} onChange={v => upd('noveltyFilter', v)} />} />
          {s.noveltyFilter && (
            <div style={{ padding: '0 18px 14px', marginTop: -6 }}>
              <div style={{ padding: '11px 14px', background: t.vellum, borderRadius: 10, fontSize: 12, color: t.inkSoft, lineHeight: 1.45, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <IcLock size={14} color={t.ember} />
                <span>
                  ORBI never reveals who confirmed a table before it happens. This filter works on patterns, not on who’s going to a specific dinner.
                </span>
              </div>
            </div>
          )}
          <div style={{ borderTop: `1px solid ${t.hairline}` }}>
            <div style={{ padding: '14px 18px 8px' }}>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, color: t.ink, letterSpacing: -0.2 }}>
                occasions you usually say yes to
              </div>
              <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 3 }}>these surface first when you open the feed.</div>
            </div>
            <div style={{ padding: '0 18px 16px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {ORBI_OCCASIONS.slice(0, 8).map(o => {
                const on = !!s.defaultOccasions[o.label];
                return (
                  <button key={o.id} onClick={() => updO(o.label, !on)} style={{
                    padding: '7px 12px', borderRadius: 999, cursor: 'pointer',
                    border: `1px solid ${on ? t.terracotta : t.divider}`,
                    background: on ? t.terracotta : 'transparent',
                    color: on ? ORBI_ON : t.inkSoft,
                    fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500,
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}>
                    <span style={{ width: 5, height: 5, borderRadius: '50%', background: on ? ORBI_ON : o.dot }} />
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        </SetGroup>

        <SetGroup t={t} kicker="when ORBI talks to you" title="quiet by default">
          <NotifRow t={t} title="the morning of" sub="event reminders" on={s.notifs.reminders} onChange={v => updN('reminders', v)} icon={<IcFlameF size={16} color={t.ember} />} />
          <NotifRow t={t} title="when your seat is held" sub="new spot confirmations" on={s.notifs.confirmations} onChange={v => updN('confirmations', v)} icon={<IcSeatF size={16} color={t.olive} />} />
          <NotifRow t={t} title="the morning after" sub="suggestions from last night's table" on={s.notifs.suggestions} onChange={v => updN('suggestions', v)} icon={<IcSparkleF size={16} color={t.gold} />} />
          <NotifRow t={t} title="when a table's photo lands" sub="post-dinner photo uploads" on={s.notifs.photos} onChange={v => updN('photos', v)} icon={<IcCamera size={16} color={t.inkMuted} stroke={1.6} />} last />
        </SetGroup>

        {/* ── Account ───────────────────────────────────────────── */}
        <SetGroup t={t} kicker="yours" title="account">
          <SetLink t={t} title="edit your card" sub="name, photo, neighborhood" icon={<IcUser size={16} color={t.ink} stroke={1.6} />} />
          <SetLink t={t} title="linked accounts" sub="Resy & OpenTable — coming this fall" icon={<IcLogo size={14} color={t.inkMuted} />} disabled />
          <SetLink t={t} title="sign out" sub="see you next week" icon={<IcUnlock size={16} color={t.inkSoft} stroke={1.6} />} />
          <button onClick={() => upd('showLeaveModal', true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 14,
              width: '100%', padding: '14px 18px', background: 'none', border: 'none',
              borderTop: `1px solid ${t.hairline}`, cursor: 'pointer', textAlign: 'left',
            }}>
            <div style={{ width: 28, display: 'flex', justifyContent: 'center' }}>
              <IcX size={16} color={t.ember} stroke={1.8} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, color: t.ember, letterSpacing: -0.2 }}>
                leave ORBI
              </div>
              <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 1 }}>
                gentler than a delete button. but final.
              </div>
            </div>
            <IcChevR size={14} color={t.inkFaint} />
          </button>
        </SetGroup>

        <div style={{ textAlign: 'center', padding: '20px 24px 0', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 14, color: t.inkMuted, lineHeight: 1.4 }}>
          made for the table.<br/>
          <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9, color: t.inkFaint, letterSpacing: 1.4, textTransform: 'uppercase' }}>orbi · v 0.7 · nyc</span>
        </div>
      </div>

      {/* Leave ORBI confirmation modal */}
      {s.showLeaveModal && <LeaveModal t={t} onClose={() => upd('showLeaveModal', false)} onConfirm={() => upd('showLeaveModal', false)} />}
    </div>
  );
}

// ── Setting building blocks ──
function SetGroup({ t, kicker, title, children }) {
  return (
    <div style={{ margin: '0 20px 22px' }}>
      <div style={{ padding: '0 6px 10px' }}>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 2 }}>{kicker}</div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.ink, letterSpacing: -0.3, lineHeight: 1.1 }}>{title}</div>
      </div>
      <div style={{ background: t.paper, borderRadius: 16, overflow: 'hidden', border: `1px solid ${t.hairline}` }}>
        {children}
      </div>
    </div>
  );
}

function SetRow({ t, title, sub, control, last }) {
  return (
    <div style={{
      padding: '14px 18px',
      borderBottom: last ? 'none' : `1px solid ${t.hairline}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, color: t.ink, lineHeight: 1.2, letterSpacing: -0.2 }}>
            {title}
          </div>
          {sub && <div style={{ fontSize: 11.5, color: t.inkMuted, marginTop: 3 }}>{sub}</div>}
        </div>
        <div style={{ flexShrink: 0 }}>{control}</div>
      </div>
    </div>
  );
}

function NotifRow({ t, title, sub, on, onChange, icon, last }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 18px',
      borderBottom: last ? 'none' : `1px solid ${t.hairline}`,
    }}>
      <div style={{ width: 28, display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, color: t.ink, lineHeight: 1.2, letterSpacing: -0.2 }}>
          {title}
        </div>
        {sub && <div style={{ fontSize: 11.5, color: t.inkMuted, marginTop: 3 }}>{sub}</div>}
      </div>
      <Toggle t={t} on={on} onChange={onChange} />
    </div>
  );
}

function SetLink({ t, title, sub, icon, disabled }) {
  return (
    <button disabled={disabled}
      style={{
        display: 'flex', alignItems: 'center', gap: 14,
        width: '100%', padding: '14px 18px', background: 'none', border: 'none',
        borderBottom: `1px solid ${t.hairline}`, cursor: disabled ? 'default' : 'pointer', textAlign: 'left',
        opacity: disabled ? 0.5 : 1,
      }}>
      <div style={{ width: 28, display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, color: t.ink, letterSpacing: -0.2 }}>
          {title}
        </div>
        {sub && <div style={{ fontSize: 11.5, color: t.inkMuted, marginTop: 1 }}>{sub}</div>}
      </div>
      <IcChevR size={14} color={t.inkFaint} />
    </button>
  );
}

function Toggle({ t, on, onChange }) {
  return (
    <button onClick={() => onChange(!on)} style={{
      width: 44, height: 26, borderRadius: 13, border: 'none',
      background: on ? t.terracotta : t.divider, cursor: 'pointer',
      position: 'relative', transition: 'background 0.2s', padding: 0,
      flexShrink: 0,
    }}>
      <div style={{
        position: 'absolute', top: 3, left: on ? 21 : 3,
        width: 20, height: 20, borderRadius: '50%', background: '#fff',
        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.25), 0 0 0 0.5px rgba(0,0,0,0.04)',
      }} />
    </button>
  );
}

function Seg({ t, value, options, onChange }) {
  return (
    <div style={{ display: 'inline-flex', gap: 2, background: t.surface, border: `1px solid ${t.hairline}`, borderRadius: 999, padding: 3 }}>
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)} style={{
          padding: '6px 11px', borderRadius: 999, border: 'none', cursor: 'pointer',
          background: value === o.value ? t.ink : 'transparent',
          color: value === o.value ? t.paper : t.inkSoft,
          fontFamily: ORBI_TYPE.sans, fontSize: 11.5, fontWeight: 500, whiteSpace: 'nowrap',
        }}>{o.label}</button>
      ))}
    </div>
  );
}

function LeaveModal({ t, onClose, onConfirm }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, zIndex: 100,
      background: 'rgba(20,12,6,0.55)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '20px', animation: 'orbi-fadein 0.25s',
    }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}
        style={{
          background: t.paper, borderRadius: 22, padding: '32px 26px 26px',
          maxWidth: 320, width: '100%',
          boxShadow: '0 30px 80px -20px rgba(0,0,0,0.5)',
          backgroundImage: `linear-gradient(135deg, ${t.paper}, ${t.surface})`,
        }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', background: t.vellum, color: t.ember, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
          <IcMoonF size={20} />
        </div>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 32, lineHeight: 1.0, color: t.ink, letterSpacing: -0.5 }}>
          Leave ORBI?
        </div>
        <div style={{ marginTop: 14, fontSize: 14, color: t.inkSoft, lineHeight: 1.55 }}>
          Your memories stay here until you confirm. <span style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', color: t.ink }}>This can’t be undone.</span>
        </div>
        <div style={{ marginTop: 10, fontSize: 13, color: t.inkMuted, lineHeight: 1.5, fontStyle: 'italic', fontFamily: ORBI_TYPE.display }}>
          If you change your mind, you’ll come back as a new guest at a new table.
        </div>
        <div style={{ marginTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button onClick={onClose}
            style={{ padding: '14px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 14.5, fontWeight: 500, cursor: 'pointer' }}>
            Stay
          </button>
          <button onClick={onConfirm}
            style={{ padding: '14px', borderRadius: 999, border: `1px solid ${t.ember}40`, background: 'transparent', color: t.ember, fontFamily: ORBI_TYPE.sans, fontSize: 14, cursor: 'pointer' }}>
            Leave the table
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  RSVPScreen, RevealScreen, ConnectScreen, PhotosScreen, ProfileScreen, NotificationsScreen, EmptyScreen,
  CheckInScreen, SettingsScreen, LeaveModal,
  Particles, SpinDot, Stat, Section, Row,
});

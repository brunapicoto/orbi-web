// ORBI screens — all the destinations the user can navigate to.
// Each accepts {t, nav, state, setState} and renders inside the iOS frame.

const { useState: useS, useEffect: useE, useRef: useR } = React;

// ─── Home feed ────────────────────────────────────────────────────────────
function HomeScreen({ t, dark, nav, state, setState }) {
  const [filter, setFilter] = useS('all');
  const [view, setView] = useS('list');
  const list = state.reservations.filter(r => {
    if (filter === 'open')  return !r.full;
    if (filter === 'going') return state.rsvpedIds.includes(r.id);
    return true;
  });

  // Map view — same data, different surface
  if (view === 'map') {
    return (
      <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative' }}>
        <div style={{ position: 'absolute', top: 56, left: 16, right: 16, zIndex: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{
            display: 'inline-flex', background: t.paper, borderRadius: 999, padding: 4,
            boxShadow: `0 1px 0 ${t.hairline}, 0 8px 20px -10px rgba(42,31,25,0.25)`,
          }}>
            <button onClick={() => setView('list')}
              style={{ padding: '7px 14px', borderRadius: 999, border: 'none', background: 'transparent', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <IcFeed size={14} stroke={1.6} />
              list
            </button>
            <button
              style={{ padding: '7px 14px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'default', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <IcPin size={14} stroke={1.8} />
              map
            </button>
          </div>
          <button style={{ width: 38, height: 38, borderRadius: '50%', background: t.paper, border: 'none', color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: `0 8px 20px -10px rgba(42,31,25,0.25)` }}>
            <IcSearch size={18} stroke={1.6} />
          </button>
        </div>
        <OrbitScreen t={t} dark={dark} nav={nav} state={state} setState={setState} hideHeader />
      </div>
    );
  }

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Header */}
      <div style={{ padding: '64px 20px 0', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>
              this week · new york
            </div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 44, lineHeight: 1, color: t.ink, letterSpacing: -1 }}>
              who’s making<br/>plans.
            </div>
          </div>
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 6, color: t.ink }}>
            <IcSearch size={22} stroke={1.6} />
          </button>
        </div>
        {/* Filter chips + view toggle */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 22 }}>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', flex: 1, minWidth: 0 }}>
            {[['all','everyone'], ['open','seats open'], ['going','you’re going']].map(([id, label]) => (
              <button key={id} onClick={() => setFilter(id)}
                style={{
                  padding: '7px 14px', borderRadius: 999,
                  border: `1px solid ${filter === id ? t.ink : t.divider}`,
                  background: filter === id ? t.ink : 'transparent',
                  color: filter === id ? t.paper : t.inkSoft,
                  fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500,
                  cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                }}>{label}</button>
            ))}
          </div>
          <button onClick={() => setView('map')}
            style={{
              padding: '7px 12px', borderRadius: 999,
              border: `1px solid ${t.ink}`, background: t.paper, color: t.ink,
              fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0,
              boxShadow: `0 1px 0 ${t.hairline}`,
            }}>
            <IcPin size={13} stroke={1.8} />
            view map
          </button>
        </div>
      </div>

      {/* Feed */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 20px 120px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Tonight's check-in banner — shown when user has RSVP'd to a reservation */}
        {state.rsvpedIds.length > 0 && (() => {
          const tonightId = state.rsvpedIds[0];
          const tonight = state.reservations.find(x => x.id === tonightId);
          if (!tonight) return null;
          return (
            <button onClick={() => { setState(x => ({ ...x, selectedId: tonight.id })); nav('checkin'); }}
              style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 14,
                background: t.ink, color: t.paper, border: 'none', cursor: 'pointer', textAlign: 'left',
                boxShadow: `0 12px 28px -14px ${t.ink}`,
              }}>
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: t.terracotta, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, animation: 'orbi-pulse-ring 2s infinite' }}>
                <IcPin size={18} color={ORBI_ON} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.2, textTransform: 'uppercase', opacity: 0.6, marginBottom: 2 }}>
                  tonight at {tonight.time}
                </div>
                <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 20, lineHeight: 1.1, letterSpacing: -0.2 }}>
                  ready for {tonight.restaurant}?
                </div>
              </div>
              <IcArrowR size={18} stroke={2} color={t.paper} />
            </button>
          );
        })()}
        {list.length === 0 ? (
          <EmptyInline t={t} />
        ) : (
          <>
            {list.map(r => (
              <ResvCard key={r.id} r={r} t={t}
                rsvped={state.rsvpedIds.includes(r.id)}
                onTap={() => { setState(x => ({ ...x, selectedId: r.id })); nav('detail'); }} />
            ))}
            <div style={{ textAlign: 'center', padding: '24px 0 16px', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', color: t.inkMuted, fontSize: 17 }}>
              that’s your table for this week.
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function EmptyInline({ t }) {
  return (
    <div style={{ padding: '40px 16px', textAlign: 'center' }}>
      <div style={{ width: 64, height: 64, margin: '0 auto 18px', borderRadius: '50%', border: `1.5px dashed ${t.inkFaint}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <IcSeatF size={28} color={t.inkFaint} />
      </div>
      <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 24, color: t.ink, marginBottom: 6 }}>
        no open spots yet.
      </div>
      <div style={{ fontSize: 13.5, color: t.inkSoft, lineHeight: 1.5, maxWidth: 240, margin: '0 auto' }}>
        when someone in your orbit opens a table, you’ll see it here.
      </div>
    </div>
  );
}

// ─── Reservation detail (pre-RSVP) ───────────────────────────────────────
function DetailScreen({ t, dark, nav, state, setState }) {
  const [shared, setShared] = useS(false);
  const r = state.reservations.find(x => x.id === state.selectedId);
  if (!r) return null;
  const open = r.spots - r.taken;
  const occ = ORBI_OCCASIONS.find(o => o.label === r.occasion) || { dot: t.terracotta };
  const rsvped = state.rsvpedIds.includes(r.id);
  const back = state.from || 'mine';
  const interested = (state.interestedIds || []).includes(r.id);
  const toggleStar = () => setState(x => {
    const cur = x.interestedIds || [];
    return { ...x, interestedIds: cur.includes(r.id) ? cur.filter(i => i !== r.id) : [...cur, r.id] };
  });

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden' }}>
      {/* Hero image */}
      <div style={{ position: 'relative', height: 380 }}>
        <div style={{ position: 'absolute', inset: 0, background: `url(${r.img}) center/cover` }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,12,6,0.45) 0%, rgba(20,12,6,0) 35%, rgba(20,12,6,0.85) 100%)' }} />
        {/* Top bar */}
        <div style={{ position: 'absolute', top: 60, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', zIndex: 5 }}>
          <button onClick={() => nav(back)} style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', background: 'rgba(20,12,6,0.42)', backdropFilter: 'blur(10px)', color: '#F1EBD8', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <IcChevL size={20} />
          </button>
          <button style={{ width: 40, height: 40, borderRadius: '50%', border: 'none', background: 'rgba(20,12,6,0.42)', backdropFilter: 'blur(10px)', color: '#F1EBD8', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
            <IcMore size={18} />
          </button>
        </div>
        {/* Title */}
        <div style={{ position: 'absolute', bottom: 28, left: 24, right: 24, color: '#F4F1F1' }}>
          <Pill color={'#F4F1F1'} bg="rgba(20,12,6,0.45)" style={{ backdropFilter: 'blur(10px)', marginBottom: 14 }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: occ.dot, display: 'inline-block' }} />
            {r.occasion}
          </Pill>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 50, lineHeight: 0.96, letterSpacing: -1, textShadow: '0 2px 12px rgba(0,0,0,0.35)' }}>
            {r.restaurant}
          </div>
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
            {(() => { const K = window[ORBI_KIND(r.kind).icon] || IcSeatF; return <K size={13} color={'#F4F1F1'} stroke={1.7} />; })()}
            <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', opacity: 0.85 }}>
              {ORBI_KIND(r.kind).label} · {r.neighborhood}
            </span>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      <div style={{ padding: '24px 24px 230px', overflowY: 'auto', height: 'calc(100% - 380px)', scrollbarWidth: 'none' }}>
        {/* Time row */}
        <div style={{ display: 'flex', gap: 14, padding: '14px 0', borderBottom: `1px solid ${t.hairline}` }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>when</div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.ink, lineHeight: 1 }}>{r.dateLabel}</div>
            <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 2 }}>{r.dateSub} · {r.time}</div>
          </div>
          <div style={{ width: 1, background: t.hairline }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>{ORBI_KIND(r.kind).group}</div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, color: t.terracotta, lineHeight: 1 }}>
              {r.spots} {ORBI_KIND(r.kind).open}
            </div>
            <div style={{ fontSize: 13, color: t.inkSoft, marginTop: 2 }}>{open} still open</div>
          </div>
        </div>

        {/* Minimum to happen — every plan needs 3+ */}
        {(() => {
          const min = r.min || 3;
          const confirmed = r.taken >= min;
          return (
            <div style={{ marginTop: 16, padding: '14px 16px', borderRadius: 16, background: t.paper }}>
              <div style={{ display: 'flex', gap: 5 }}>
                {Array.from({ length: r.spots }).map((_, i) => (
                  <div key={i} style={{ flex: 1, height: 7, borderRadius: 4, background: i < r.taken ? t.terracotta : i < min ? t.surface : t.hairline, outline: i === min - 1 ? `1px dashed ${t.inkFaint}` : 'none', outlineOffset: 2 }} />
                ))}
              </div>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 12, color: t.ink, marginTop: 10 }}>
                {r.full ? 'full · next time' : confirmed ? `${r.taken} of ${r.spots} in · confirmed, it’s happening` : `${r.taken} of ${r.spots} in · ${min - r.taken} more to confirm`}
              </div>
              <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 4, lineHeight: 1.45 }}>
                needs {min} to happen. if it doesn’t reach {min}, it quietly doesn’t happen. nobody gets a no.
              </div>
            </div>
          );
        })()}

        {/* Host note — the host stays anonymous */}
        <div style={{ marginTop: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: t.surface, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {window.OrbiMark ? <OrbiMark size={26} color={t.terracotta} /> : null}
            </div>
            <div>
              <div style={{ fontSize: 13, color: t.inkMuted }}>{r.host.name === 'You' ? 'your plan' : 'hosted by'}</div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 20, color: t.ink, lineHeight: 1 }}>{r.host.name === 'You' ? 'you’re hosting' : `someone with ${r.mutuals || 4} mutuals`}</div>
            </div>
          </div>
          <div style={{
            background: t.surface, padding: '16px 18px', borderRadius: 12,
            border: `1px solid ${t.hairline}`,
            fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 17, lineHeight: 1.45, color: t.inkSoft,
          }}>
            “{r.note}”
          </div>
        </div>

        {/* Interest + host orbit card */}
        {r.interested != null && (
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: t.paper, borderRadius: 16, boxShadow: `0 1px 0 ${t.hairline}` }}>
            <div style={{ width: 38, height: 38, borderRadius: '50%', background: t.surface, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <IcFlameF size={17} color={t.terracotta} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500, color: t.ink }}>{r.interested + (interested ? 1 : 0)} people interested</div>
              <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 1 }}>{r.fromMutuals === false ? 'one step from your network' : 'from your mutuals'} · you see counts, never names</div>
            </div>
          </div>
        )}

        {/* Location card + mini map */}
        {r.address && window.MiniMap && (
          <div style={{ marginTop: 12, background: t.paper, borderRadius: 16, padding: 6, boxShadow: `0 1px 0 ${t.hairline}` }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 8px 10px' }}>
              <div style={{ width: 38, height: 38, borderRadius: '50%', background: t.surface, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <IcPin size={17} color={t.ink} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, fontWeight: 500, color: t.ink }}>{r.restaurant}</div>
                <div style={{ fontSize: 12, color: t.inkMuted, marginTop: 1 }}>{r.address} · {r.neighborhood} · {r.dist}</div>
              </div>
              <IcNavigate size={18} color={t.terracotta} stroke={1.8} />
            </div>
            <MiniMap r={r} t={t} dark={dark} />
          </div>
        )}

        {/* The mystery line */}
        <div style={{ marginTop: 16, padding: '18px 16px', background: t.vellum, borderRadius: 12, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <IcLock size={18} color={t.ember} />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 500, color: t.ink, marginBottom: 3 }}>
              You won’t see who else is going.
            </div>
            <div style={{ fontSize: 12.5, color: t.inkSoft, lineHeight: 1.5 }}>
              Not even the host knows. Check in at the door and the group is revealed.
            </div>
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 36px', background: `linear-gradient(180deg, ${t.bg}00 0%, ${t.bg} 30%)` }}>
        {shared && (
          <div style={{ marginBottom: 10, padding: '10px 14px', borderRadius: 12, background: t.ink, color: t.bg, fontSize: 12.5, textAlign: 'center', animation: 'orbi-fadein 0.25s' }}>
            Link copied — friends see the plan, never the guest list.
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
          <button onClick={toggleStar} style={{ flex: 1, padding: '12px', borderRadius: 999, border: `1px solid ${interested ? t.terracotta : t.divider}`, background: interested ? t.terracotta : t.paper, color: interested ? ORBI_ON : t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 13.5, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            {interested ? <IcStarF size={15} /> : <IcStar size={15} stroke={1.8} />}
            {interested ? 'Interested' : 'I’m interested'}
          </button>
          <button onClick={() => { setShared(true); setTimeout(() => setShared(false), 2200); }} style={{ flex: 1, padding: '12px', borderRadius: 999, border: `1px solid ${t.divider}`, background: t.paper, color: t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 13.5, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <IcShare size={15} stroke={1.8} /> Share with friends
          </button>
        </div>
        {r.full ? (
          <button disabled style={{ width: '100%', padding: '18px', borderRadius: 999, border: `1px solid ${t.divider}`, background: t.surface, color: t.inkMuted, fontFamily: ORBI_TYPE.sans, fontSize: 15 }}>
            Table is full — we’ll ping you next time
          </button>
        ) : rsvped ? (
          <button onClick={() => {
            setState(x => ({ ...x, rsvpedIds: x.rsvpedIds.filter(i => i !== r.id) }));
            nav(back);
          }} style={{ width: '100%', padding: '18px', borderRadius: 999, border: `1px solid ${t.divider}`, background: t.paper, color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 15, cursor: 'pointer' }}>
            Release my seat
          </button>
        ) : (
          <button onClick={() => nav('rsvp')}
            style={{ width: '100%', padding: '18px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15.5, fontWeight: 500, cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, boxShadow: `0 12px 28px -10px ${t.ink}` }}>
            <IcLock size={16} stroke={2} />
            Save a spot without seeing who’s coming
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Create reservation ──────────────────────────────────────────────────
function CreateScreen({ t, dark, nav, state, setState }) {
  const [kind, setKind] = useS('dinner');
  const [restaurant, setR] = useS('');
  const [neighborhood, setN] = useS('');
  const [dateLabel, setDate] = useS('Friday');
  const [time, setTime] = useS('7:30pm');
  const [spots, setSpots] = useS(4);
  const [occasion, setOcc] = useS('after-work');
  const [note, setNote] = useS('');

  const kindImg = { dinner: ORBI_IMAGES.table2, drinks: ORBI_IMAGES.bar, run: ORBI_IMAGES.run, watch: ORBI_IMAGES.sports, coffee: ORBI_IMAGES.coffee };
  const valid = restaurant.length > 0;
  const submit = () => {
    const id = 'r' + Math.random().toString(36).slice(2, 7);
    const occObj = ORBI_OCCASIONS.find(o => o.label === occasion) || ORBI_OCCASIONS[0];
    const r = {
      id, kind, host: { name: 'You', img: ORBI_IMAGES.p1 },
      restaurant, neighborhood: neighborhood || 'Brooklyn',
      img: kindImg[kind] || ORBI_IMAGES.table2,
      dateLabel, dateSub: 'Nov 22', time,
      spots, taken: 1, occasion: occObj.label,
      note: note || 'No pressure, just good company.',
    };
    setState(x => ({ ...x, reservations: [r, ...x.reservations], rsvpedIds: [...x.rsvpedIds, id] }));
    nav('home');
  };

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ padding: '60px 20px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={() => nav('home')} style={{ background: 'none', border: 'none', color: t.inkSoft, fontFamily: ORBI_TYPE.sans, fontSize: 14, cursor: 'pointer' }}>Cancel</button>
        <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted }}>open a plan</div>
        <div style={{ width: 50 }} />
      </div>

      {/* Hero question */}
      <div style={{ padding: '12px 24px 22px' }}>
        <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1.0, color: t.ink, letterSpacing: -0.6 }}>
          what’s the<br />plan?
        </div>
      </div>

      {/* Form */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 20px 220px' }}>
        <FieldLabel t={t}>kind of plan</FieldLabel>
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 2 }}>
          {ORBI_KINDS.map(k => {
            const K = window[k.icon] || IcSeatF;
            const on = kind === k.id;
            return (
              <button key={k.id} onClick={() => setKind(k.id)}
                style={{
                  flexShrink: 0, padding: '10px 14px', borderRadius: 12, cursor: 'pointer',
                  border: `1px solid ${on ? t.terracotta : t.divider}`,
                  background: on ? t.terracotta : 'transparent',
                  color: on ? ORBI_ON : t.inkSoft,
                  fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 500,
                  display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 72,
                }}>
                <K size={20} color={on ? ORBI_ON : t.ink} stroke={1.7} />
                {k.label}
              </button>
            );
          })}
        </div>

        <FieldLabel t={t}>{kind === 'run' ? 'meeting spot' : kind === 'watch' ? 'where' : 'place'}</FieldLabel>
        <input value={restaurant} onChange={e => setR(e.target.value)} placeholder={kind === 'run' ? ' e.g. McCarren Park' : kind === 'drinks' ? ' e.g. Attaboy, Mr. Fong’s' : kind === 'watch' ? ' e.g. Banter Bar' : kind === 'coffee' ? ' e.g. Sey Coffee' : ' e.g. Estela, Sailor'}
          style={inputStyle(t, true)} />

        <FieldLabel t={t}>neighborhood</FieldLabel>
        <input value={neighborhood} onChange={e => setN(e.target.value)} placeholder=" Nolita, Fort Greene…"
          style={inputStyle(t)} />

        {/* Date + time row */}
        <div style={{ display: 'flex', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <FieldLabel t={t}>day</FieldLabel>
            <PickerRow t={t} value={dateLabel} options={['Wed', 'Thu', 'Fri', 'Sat', 'Sun']}
              fullLabels={['Wednesday','Thursday','Friday','Saturday','Sunday']} onChange={setDate} />
          </div>
          <div style={{ flex: 1 }}>
            <FieldLabel t={t}>time</FieldLabel>
            <input value={time} onChange={e => setTime(e.target.value)} style={inputStyle(t)} />
          </div>
        </div>

        {/* Seats stepper */}
        <FieldLabel t={t}>seats at the table</FieldLabel>
        <div style={{ background: t.paper, border: `1px solid ${t.hairline}`, borderRadius: 14, padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, color: t.ink, lineHeight: 1 }}>{spots}</div>
            <div style={{ fontSize: 11.5, color: t.inkMuted, marginTop: 4 }}>including you</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <Stepper t={t} icon={<IcX size={14} />} onClick={() => setSpots(Math.max(2, spots - 1))} />
            <Stepper t={t} icon={<IcPlus size={14} />} onClick={() => setSpots(Math.min(10, spots + 1))} />
          </div>
        </div>

        <FieldLabel t={t}>the occasion</FieldLabel>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {ORBI_OCCASIONS.slice(0, 9).map(o => (
            <button key={o.id} onClick={() => setOcc(o.label)}
              style={{
                padding: '8px 14px', borderRadius: 999, cursor: 'pointer',
                border: `1px solid ${occasion === o.label ? t.terracotta : t.divider}`,
                background: occasion === o.label ? t.terracotta : 'transparent',
                color: occasion === o.label ? ORBI_ON : t.inkSoft,
                fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 500,
                display: 'inline-flex', alignItems: 'center', gap: 7,
              }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: occasion === o.label ? ORBI_ON : o.dot }} />
              {o.label}
            </button>
          ))}
        </div>

        <FieldLabel t={t}>a note for the table <span style={{ color: t.inkFaint }}>(optional)</span></FieldLabel>
        <textarea value={note} onChange={e => setNote(e.target.value)}
          placeholder=" “I’ve been saving this table for months…”"
          rows={3}
          style={{ ...inputStyle(t), resize: 'none', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 16 }} />
      </div>

      {/* Sticky CTA */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '14px 20px 36px', background: `linear-gradient(180deg, ${t.bg}00, ${t.bg} 35%)` }}>
        <div style={{ fontSize: 11.5, color: t.inkMuted, textAlign: 'center', marginBottom: 12, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 14 }}>
          you won’t see who confirms · nobody will see the list
        </div>
        <button disabled={!valid} onClick={submit}
          style={{ width: '100%', padding: '18px', borderRadius: 999, border: 'none',
            background: valid ? t.ink : t.surface, color: valid ? t.paper : t.inkMuted,
            fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, cursor: valid ? 'pointer' : 'default',
            transition: 'background 0.2s' }}>
          Send the invitation
        </button>
      </div>
    </div>
  );
}

const FieldLabel = ({ children, t }) => (
  <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted, marginTop: 20, marginBottom: 8 }}>{children}</div>
);
const inputStyle = (t, focused) => ({
  width: '100%', padding: '14px 16px', borderRadius: 14,
  border: `1px solid ${t.hairline}`, background: t.paper, color: t.ink,
  fontFamily: ORBI_TYPE.sans, fontSize: 16, outline: 'none',
  letterSpacing: -0.2,
});
const Stepper = ({ t, icon, onClick }) => (
  <button onClick={onClick} style={{ width: 34, height: 34, borderRadius: '50%', border: `1px solid ${t.divider}`, background: t.surface, color: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
    {icon}
  </button>
);

function PickerRow({ t, value, options, fullLabels, onChange }) {
  return (
    <div style={{ display: 'flex', gap: 6, background: t.paper, border: `1px solid ${t.hairline}`, borderRadius: 14, padding: 4 }}>
      {options.map((o, i) => (
        <button key={o} onClick={() => onChange(fullLabels[i])}
          style={{
            flex: 1, padding: '10px 0', borderRadius: 10, border: 'none', cursor: 'pointer',
            background: value === fullLabels[i] ? t.ink : 'transparent',
            color: value === fullLabels[i] ? t.paper : t.inkSoft,
            fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 500,
          }}>{o}</button>
      ))}
    </div>
  );
}

Object.assign(window, { HomeScreen, DetailScreen, CreateScreen, EmptyInline, FieldLabel });

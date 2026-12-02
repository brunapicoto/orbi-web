// ORBI — My calendar: your own orbit.
// Everything that's yours in one place: your week, what's next (with check-in),
// plans you're going to, plans you host (and how close they are to happening),
// plans you saved, and memories waiting to be ranked.

const { useState: useMS } = React;

const MINE_STATUS = {
  hosting: { label: 'hosting', icon: 'host' },
  going:   { label: 'going',   icon: 'going' },
  saved:   { label: 'saved',   icon: 'saved' },
};

function StatusPill({ t, status }) {
  const on = status === 'hosting' || status === 'going';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 999, flexShrink: 0,
      background: status === 'hosting' ? t.terracotta : status === 'going' ? t.surface : 'transparent',
      border: status === 'saved' ? `1px dashed ${t.inkFaint}` : 'none',
      color: status === 'hosting' ? ORBI_ON : on ? t.ink : t.inkMuted,
      fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 0.4,
    }}>
      {status === 'saved' ? <IcStarF size={9} /> : status === 'going' ? <IcCheck size={9} stroke={2.6} /> : <OrbitMark size={9} color={ORBI_ON} />}
      {MINE_STATUS[status].label}
    </span>
  );
}

function MyCalendarScreen({ t, dark, nav, state, setState }) {
  const [day, setDay] = useMS(null);
  const interestedIds = state.interestedIds || [];
  const statusOf = (r) => r.host && r.host.name === 'You' ? 'hosting'
    : state.rsvpedIds.includes(r.id) ? 'going'
    : interestedIds.includes(r.id) ? 'saved' : null;
  const mine = state.reservations
    .map(r => ({ r, status: statusOf(r) }))
    .filter(x => x.status)
    .sort((a, b) => dayOf(a.r) - dayOf(b.r) || timeToMin(a.r.time) - timeToMin(b.r.time));
  const committed = mine.filter(x => x.status !== 'saved');
  const upcoming = committed.filter(x => dayOf(x.r) > ORBI_TODAY || (dayOf(x.r) === ORBI_TODAY));
  const next = upcoming[0];
  const hosting = mine.filter(x => x.status === 'hosting');
  const shown = day ? mine.filter(x => dayOf(x.r) === day) : mine;
  const byDay = ORBI_WEEK.map(w => ({ w, items: shown.filter(x => dayOf(x.r) === w.day) })).filter(g => g.items.length);
  const ev = state.pastEvents[0];
  const toRank = !(((state.memory || {})[ev.id] || {}).rankDone);
  const open = (r) => { setState(x => ({ ...x, selectedId: r.id, from: 'mine' })); nav('detail'); };

  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, display: 'flex', flexDirection: 'column' }}>
      <DiscoverHeader t={t} nav={nav} />
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 130, scrollbarWidth: 'none' }}>
        <div style={{ padding: '16px 18px 0' }}>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 4 }}>
            {committed.length} plans · {hosting.length} hosting · {mine.length - committed.length} saved
          </div>
          <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 40, lineHeight: 0.98, letterSpacing: -1 }}>my calendar.</div>
        </div>

        {/* Your week */}
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 14px 4px' }}>
          {ORBI_WEEK.map(w => {
            const items = mine.filter(x => dayOf(x.r) === w.day);
            const lead = items.find(x => x.status !== 'saved');
            const sel = day === w.day;
            return (
              <button key={w.day} onClick={() => setDay(sel ? null : w.day)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', width: 50, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, color: t.ink }}>
                <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 0.8, textTransform: 'uppercase', color: w.day === ORBI_TODAY ? t.terracotta : t.inkMuted }}>{w.dow}</span>
                <div style={{
                  width: 42, height: 42, borderRadius: 14, position: 'relative', overflow: 'hidden',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: lead ? `${t.surface} url(${lead.r.img}) center/cover` : sel ? t.ink : t.surface,
                  boxShadow: sel ? `0 0 0 2px ${t.terracotta}` : items.length && !lead ? `inset 0 0 0 1px ${t.inkFaint}` : 'none',
                  fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 20, color: sel && !lead ? t.bg : t.ink,
                  opacity: items.length || sel ? 1 : 0.55,
                }}>
                  {lead && <span style={{ position: 'absolute', inset: 0, background: 'rgba(14,12,13,0.45)' }} />}
                  <span style={{ position: 'relative', color: lead ? '#F4F1F1' : undefined }}>{w.day}</span>
                </div>
                <div style={{ display: 'flex', gap: 3, height: 4 }}>
                  {items.slice(0, 3).map(x => <span key={x.r.id} style={{ width: 4, height: 4, borderRadius: '50%', background: x.status === 'saved' ? t.inkFaint : t.terracotta }} />)}
                </div>
              </button>
            );
          })}
        </div>

        {/* Next up */}
        {next && !day && (
          <div style={{ padding: '14px 18px 0' }}>
            <div onClick={() => open(next.r)} style={{ position: 'relative', height: 190, borderRadius: 22, overflow: 'hidden', cursor: 'pointer', background: `${t.surface} url(${next.r.img}) center/cover`, boxShadow: shadowSoft(t) }}>
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(14,12,13,0.15) 0%, rgba(14,12,13,0.88) 100%)' }} />
              <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
                <span style={{ padding: '4px 9px', borderRadius: 999, background: t.terracotta, color: ORBI_ON, fontFamily: ORBI_TYPE.mono, fontSize: 10, fontWeight: 500 }}>next up</span>
                <StatusPill t={t} status={next.status} />
              </div>
              <div style={{ position: 'absolute', left: 14, right: 14, bottom: 12, color: '#F4F1F1' }}>
                <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, opacity: 0.85 }}>{whenLabel(next.r).toLowerCase()} · {next.r.neighborhood.toLowerCase()}</div>
                <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 30, lineHeight: 1, marginTop: 3 }}>{next.r.restaurant}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 11 }}>{next.r.taken >= (next.r.min || 3) ? 'confirmed · it’s happening' : `${(next.r.min || 3) - next.r.taken} more to confirm`}</span>
                  {dayOf(next.r) === ORBI_TODAY ? (
                    <button onClick={(e) => { e.stopPropagation(); setState(x => ({ ...x, selectedId: next.r.id })); nav('checkin'); }} style={{ marginLeft: 'auto', padding: '8px 13px', borderRadius: 999, border: 'none', background: '#F4F1F1', color: '#0E0C0D', fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <IcPin size={13} stroke={2} /> check in
                    </button>
                  ) : (
                    <span style={{ marginLeft: 'auto', padding: '8px 13px', borderRadius: 999, background: 'rgba(244,241,241,0.16)', fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      check-in opens {next.r.dateLabel.toLowerCase()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Hosting — how close each is to happening */}
        {hosting.length > 0 && !day && (
          <div style={{ padding: '20px 18px 0' }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, marginBottom: 8 }}>you’re hosting</div>
            {hosting.map(({ r }) => {
              const min = r.min || 3;
              return (
                <div key={r.id} onClick={() => open(r)} style={{ background: t.paper, borderRadius: 16, padding: 12, marginBottom: 8, cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <div style={{ fontSize: 14.5, fontWeight: 600 }}>{r.restaurant}</div>
                    <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10.5, color: t.inkMuted }}>{r.dateLabel.slice(0, 3).toLowerCase()} · {r.time}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 4, marginTop: 10 }}>
                    {Array.from({ length: r.spots }).map((_, i) => <div key={i} style={{ flex: 1, height: 6, borderRadius: 3, background: i < r.taken ? t.terracotta : i < min ? t.surface : t.hairline }} />)}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontFamily: ORBI_TYPE.mono, fontSize: 11 }}>
                    <span style={{ color: t.ink }}>{r.taken} of {r.spots} in{r.taken < min ? ` · ${min - r.taken} more to confirm` : ' · confirmed'}</span>
                    <span style={{ color: t.terracotta }}>share →</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Agenda by day */}
        <div style={{ padding: '20px 18px 0' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22 }}>{day ? `${ORBI_WEEK.find(w => w.day === day).long.toLowerCase()}` : 'this week'}</div>
            {day && <button onClick={() => setDay(null)} style={{ background: 'none', border: 'none', color: t.terracotta, fontFamily: ORBI_TYPE.sans, fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>whole week</button>}
          </div>
          {byDay.length === 0 && (
            <div style={{ padding: '18px 0', fontSize: 13, color: t.inkSoft, lineHeight: 1.5 }}>
              nothing on {day ? 'this day' : 'your calendar'} yet.
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button onClick={() => nav('home')} style={{ padding: '10px 14px', borderRadius: 999, border: `1px solid ${t.divider}`, background: 'transparent', color: t.ink, fontFamily: ORBI_TYPE.sans, fontSize: 13, cursor: 'pointer' }}>explore plans</button>
                <button onClick={() => nav('create')} style={{ padding: '10px 14px', borderRadius: 999, border: 'none', background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>host something</button>
              </div>
            </div>
          )}
          {byDay.map(({ w, items }) => (
            <div key={w.day} style={{ display: 'flex', gap: 12, marginTop: 12 }}>
              <div style={{ width: 40, flexShrink: 0, textAlign: 'center', paddingTop: 4 }}>
                <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, color: w.day === ORBI_TODAY ? t.terracotta : t.inkMuted, textTransform: 'uppercase' }}>{w.dow}</div>
                <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 26, lineHeight: 1 }}>{w.day}</div>
              </div>
              <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {items.map(({ r, status }) => (
                  <button key={r.id} onClick={() => open(r)} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: 9, borderRadius: 16, border: status === 'saved' ? `1px dashed ${t.divider}` : 'none', background: status === 'saved' ? 'transparent' : t.paper, color: t.ink, cursor: 'pointer', textAlign: 'left', opacity: r.full && status === 'saved' ? 0.6 : 1 }}>
                    <div style={{ width: 46, height: 46, borderRadius: 12, background: `${t.surface} url(${r.img}) center/cover`, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.restaurant}</div>
                      <div style={{ fontSize: 11.5, color: t.inkMuted, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.time} · {r.neighborhood}</div>
                      <div style={{ marginTop: 4 }}><SpotsTag r={r} t={t} /></div>
                    </div>
                    <StatusPill t={t} status={status} />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* After the plan */}
        {!day && (
          <div style={{ padding: '22px 18px 0' }}>
            <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, marginBottom: 8 }}>after the plan</div>
            <button onClick={() => nav('reveal')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: 10, marginBottom: 8, borderRadius: 16, border: 'none', background: t.terracotta, color: ORBI_ON, cursor: 'pointer', textAlign: 'left' }}>
              <div style={{ display: 'flex', flexShrink: 0 }}>
                {[ORBI_IMAGES.p2, ORBI_IMAGES.p4, ORBI_IMAGES.p6].map((src, i) => <Avatar key={i} src={src} size={30} style={{ marginLeft: i ? -10 : 0, boxShadow: `0 0 0 2px ${t.terracotta}` }} />)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>who did you meet at {ev.restaurant.toLowerCase()}?</div>
                <div style={{ fontSize: 12, marginTop: 2 }}>see who showed up · keep them in your orbit</div>
              </div>
              <IcChevR size={16} />
            </button>
            <button onClick={() => nav('rate')} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, border: 'none', background: t.paper, color: t.ink, cursor: 'pointer', textAlign: 'left' }}>
              <div style={{ width: 46, height: 46, borderRadius: 12, background: `${t.surface} url(${ev.photos[0]}) center/cover`, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{ev.restaurant} · {ev.date.toLowerCase()}</div>
                <div style={{ fontSize: 12, color: toRank ? t.terracotta : t.inkMuted, marginTop: 2 }}>{toRank ? 'how was it? rank it among your dinners' : 'ranked · see the memory'}</div>
              </div>
              <IcChevR size={16} color={t.inkMuted} />
            </button>
          </div>
        )}
        {!day && window.RankingsTeaser && <RankingsTeaser t={t} nav={nav} state={state} setState={setState} />}
      </div>
    </div>
  );
}

Object.assign(window, { MyCalendarScreen, StatusPill });

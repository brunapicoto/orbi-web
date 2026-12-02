// ORBI — main orchestrator
// Wires brand artboards + iOS screen artboards + the live prototype + Android parity
// into a single DesignCanvas. Tweaks panel toggles dark mode + screen variants.

// ─── A non-interactive phone preview for the artboard grid ─────────────
function PhonePreview({ children, dark = false, w = 402, h = 874 }) {
  return (
    <div style={{ background: '#f0eee9', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
      <IOSDevice width={w} height={h} dark={dark}>
        {children}
      </IOSDevice>
    </div>
  );
}

// Pre-seeded state for static artboard previews
function staticState(overrides = {}) {
  return {
    screen: 'home',
    onbStep: 0,
    reservations: seedReservations(),
    pastEvents: seedPastEvents(),
    connections: seedConnections(),
    rsvpedIds: ['r2'],
    selectedId: 'r1',
    revealStep: 4,
    ...overrides,
  };
}

// Render any screen non-interactively with frozen state
function StaticScreen({ Screen, state: stateOver = {}, dark = false, navTarget = null }) {
  const [s, set] = React.useState(staticState(stateOver));
  const nav = (target) => {};
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  return (
    <PhonePreview dark={dark}>
      <Screen t={t} dark={dark} nav={nav} state={s} setState={set} />
    </PhonePreview>
  );
}

// ─── The interactive prototype ─────────────────────────────────────────
function LivePrototype({ dark, onResetReady }) {
  const [s, setS] = useOrbiState();
  const t = dark ? ORBI_DARK : ORBI_LIGHT;

  // Reset hook for Tweaks panel
  React.useEffect(() => {
    if (!onResetReady) return;
    onResetReady(() => {
      try { localStorage.removeItem('orbi-state'); } catch {}
      setS({
        screen: 'onboarding', onbStep: 0,
        reservations: seedReservations(), pastEvents: seedPastEvents(),
        connections: seedConnections(), rsvpedIds: ['r2'], interestedIds: ['r8', 'n3'],
        selectedId: null, newResv: null, revealStep: 0,
      });
    });
  }, [onResetReady]);

  // Remember where sub-screens (create / search / juno) were opened from, for "back".
  const nav = (screen) => setS(x => ({
    ...x, screen,
    from: ['create', 'search', 'juno', 'rate'].includes(screen) && ['mine', 'calendar', 'home', 'map', 'rankings', 'photos'].includes(x.screen) ? x.screen : x.from,
  }));

  const screen = s.screen;
  // Plain element (not a component defined in render) so screens keep their local state across updates.
  const Inner = ({ children }) => children;

  // Tabs: My calendar · Your orbi (list / calendar / map) · Host · Starboard · Memories
  const showTabBar = ['mine', 'calendar', 'home', 'map', 'rankings', 'photos', 'profile', 'notifications', 'empty'].includes(screen);
  const activeTab = ['calendar', 'home', 'map'].includes(screen) ? 'home'
                  : ['mine', 'rankings', 'photos'].includes(screen) ? screen : null;

  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', width: '100%', position: 'relative', overflow: 'hidden' }}>
        {screen === 'onboarding' && (
          <Onboarding step={s.onbStep} t={t}
            onNext={() => {
              if (s.onbStep < 2) setS(x => ({ ...x, onbStep: x.onbStep + 1 }));
              else setS(x => ({ ...x, screen: x.loggedIn ? 'mine' : 'login' }));
            }}
            onSkip={() => setS(x => ({ ...x, screen: x.loggedIn ? 'mine' : 'login' }))} />
        )}
        {screen === 'login'         && <LoginScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'quiz'          && <QuizScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'juno'          && <JunoScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'search'        && <SearchScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'rate'          && <RateScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'rankings'      && <RankingsScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'mine'          && <MyCalendarScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'calendar'      && <CalendarScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'home'          && <ExploreScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'map'           && <MapScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'feed'          && <HomeScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'detail'        && <DetailScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'rsvp'          && <RSVPScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'checkin'       && <CheckInScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'create'        && <CreatePlanScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'reveal'        && <RevealScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'connect'       && <ConnectScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'photos'        && <PhotosScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'profile'       && <ProfileScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'notifications' && <NotificationsScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'settings'      && <SettingsScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {screen === 'empty'         && <EmptyScreen t={t} nav={nav} />}

        {showTabBar && <TabBar active={activeTab} onNav={nav} t={t} dark={dark} />}
      </div>
    </IOSDevice>
  );
}

// ─── The Canvas ─────────────────────────────────────────────────────────
function App() {
  const [tweaks, setTweak] = useTweaks(/*EDITMODE-BEGIN*/{
    "dark": false,
    "showPrototypeRing": true,
    "palette": "orbiweb"
  }/*EDITMODE-END*/);
  const dark = !!tweaks.dark;
  const highlight = !!tweaks.showPrototypeRing;
  const paletteName = tweaks.palette || 'orbiweb';
  const palette = (ORBI_PALETTES[paletteName] || ORBI_PALETTES.claret);
  // Apply synchronously DURING render so children read fresh colors immediately.
  // (Doing this in useEffect runs after paint and leaves screens on stale colors.)
  Object.keys(palette.light).forEach(k => { window.ORBI_LIGHT[k] = palette.light[k]; });
  Object.keys(palette.dark).forEach(k =>  { window.ORBI_DARK[k]  = palette.dark[k];  });

  const goToScreen = (screen) => {
    try {
      const cur = JSON.parse(localStorage.getItem('orbi-state') || '{}');
      const nextState = { ...cur, screen };
      if (screen === 'detail' || screen === 'rsvp' || screen === 'checkin') nextState.selectedId = 'r1';
      localStorage.setItem('orbi-state', JSON.stringify(nextState));
      setTimeout(() => location.reload(), 30);
    } catch {}
  };
  const resetProto = () => {
    try { localStorage.removeItem('orbi-state'); } catch {}
    setTimeout(() => location.reload(), 30);
  };

  const phoneW = 402, phoneH = 874;

  return (
    <>
      <DesignCanvas key={paletteName + (dark ? '-n' : '-d')}>
        {/* ─── Brand: Logo directions ────────────────────────────────────── */}
        <DCSection id="brand-logo" title="Brand · Logo directions" subtitle="Eight explorations — from pure wordmark to a four-seat constellation. Drag the grip to reorder; kebab → delete to cull.">
          <DCArtboard id="logo-1" label="01 · wordmark"      width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo01 /></DCArtboard>
          <DCArtboard id="logo-2" label="02 · orbit mark"    width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo02 /></DCArtboard>
          <DCArtboard id="logo-3" label="03 · empty seat"    width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo03 /></DCArtboard>
          <DCArtboard id="logo-4" label="04 · converging"    width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo04 /></DCArtboard>
          <DCArtboard id="logo-5" label="05 · the seal"      width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo05 /></DCArtboard>
          <DCArtboard id="logo-6" label="06 · the whisper"   width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo06 /></DCArtboard>
          <DCArtboard id="logo-7" label="07 · the plate"     width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo07 /></DCArtboard>
          <DCArtboard id="logo-8" label="08 · table of four" width={340} height={540} style={{ background: ORBI_LIGHT.bg }}><Logo08 /></DCArtboard>
        </DCSection>

        {/* ─── Brand: Color, Type, Voice ─────────────────────────────────── */}
        <DCSection id="brand-system" title="Brand · The system" subtitle="Palette, typography, iconography, voice. Light and dark.">
          <DCArtboard id="palette-l" label="palette · linen (recommended)" width={420} height={560}><PaletteLight /></DCArtboard>
          <DCArtboard id="palette-p" label="palette · paper (alt)"        width={420} height={560}><PalettePaper /></DCArtboard>
          <DCArtboard id="palette-d" label="palette · dark"               width={420} height={560}><PaletteDark /></DCArtboard>
          <DCArtboard id="type"      label="typography"           width={420} height={640}><TypeSpec /></DCArtboard>
          <DCArtboard id="icons"     label="iconography"          width={420} height={560}><IconSet /></DCArtboard>
          <DCArtboard id="voice"     label="voice & tone"         width={460} height={640}><VoiceSpec /></DCArtboard>
          <DCArtboard id="principles" label="brand principles"    width={420} height={560}><Principles /></DCArtboard>
        </DCSection>

        {/* ─── Live prototype ──────────────────────────────────────────────── */}
        <DCSection id="prototype" title="Live prototype · iOS" subtitle="Fully clickable. Onboard → feed → mystery RSVP → reveal → connect. Use Tweaks to jump screens or reset state.">
          <DCArtboard id="proto" label="→ tap anything" width={phoneW + 24} height={phoneH + 24} style={{ background: ORBI_LIGHT.bg, padding: 12, boxShadow: highlight ? `0 0 0 2px ${ORBI_LIGHT.terracotta}, 0 24px 56px -20px ${ORBI_LIGHT.terracotta}55` : undefined }}>
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LivePrototype dark={dark} />
            </div>
          </DCArtboard>
        </DCSection>

        {/* ─── iOS · Discover (new) ─────────────────────────────────────────── */}
        <DCSection id="ios-discover" title="iOS · Discover — pick a day, explore, see nearby" subtitle="Calendar week strip, Explore with reasons ‘why this’, a photo-pin map and a richer detail. Interest counts are public; who’s going stays a mystery.">
          <DCArtboard id="disc-cal"     label="calendar · pick a day" width={phoneW} height={phoneH}><StaticDiscover Screen={CalendarScreen} tab="calendar" dark={dark} /></DCArtboard>
          <DCArtboard id="disc-explore" label="explore · whatever you’re into" width={phoneW} height={phoneH}><StaticDiscover Screen={ExploreScreen} tab="home" dark={dark} /></DCArtboard>
          <DCArtboard id="disc-detail"  label="detail · share with friends" width={phoneW} height={phoneH}><StaticDiscover Screen={DetailScreen} tab={null} dark={dark} stateOver={{ selectedId: 'r9', rsvpedIds: ['r2'] }} /></DCArtboard>
          <DCArtboard id="disc-map"     label="map · happening nearby" width={phoneW} height={phoneH}><StaticDiscover Screen={MapScreen} tab="map" dark={dark} /></DCArtboard>
        </DCSection>

        {/* ─── Day & Night side by side ────────────────────────────────────── */}
        <DCSection id="day-night" title="Day &amp; Night · one brand, two services" subtitle="Same typography, layouts, microcopy, accent. Only surfaces shift — linen at lunch, warm umber at dinner. Left = day, right = night.">
          <DCArtboard id="dn-onb-day"  label="onboarding · lunch" width={phoneW} height={phoneH}><StaticOnboarding step={0} dark={false} /></DCArtboard>
          <DCArtboard id="dn-onb-night" label="onboarding · dinner" width={phoneW} height={phoneH}><StaticOnboarding step={0} dark={true} /></DCArtboard>
          <DCArtboard id="dn-home-day"  label="feed · lunch" width={phoneW} height={phoneH}><StaticHome dark={false} /></DCArtboard>
          <DCArtboard id="dn-home-night" label="feed · dinner" width={phoneW} height={phoneH}><StaticHome dark={true} /></DCArtboard>
          <DCArtboard id="dn-detail-day"  label="detail · lunch" width={phoneW} height={phoneH}><StaticDetail dark={false} /></DCArtboard>
          <DCArtboard id="dn-detail-night" label="detail · dinner" width={phoneW} height={phoneH}><StaticDetail dark={true} /></DCArtboard>
          <DCArtboard id="dn-rsvp-day"  label="mystery rsvp · lunch" width={phoneW} height={phoneH}><StaticRSVP phase="prompt" dark={false} /></DCArtboard>
          <DCArtboard id="dn-rsvp-night" label="mystery rsvp · dinner" width={phoneW} height={phoneH}><StaticRSVP phase="prompt" dark={true} /></DCArtboard>
          <DCArtboard id="dn-reveal-day"  label="reveal · lunch" width={phoneW} height={phoneH}><StaticReveal dark={false} /></DCArtboard>
          <DCArtboard id="dn-reveal-night" label="reveal · dinner" width={phoneW} height={phoneH}><StaticReveal dark={true} /></DCArtboard>
          <DCArtboard id="dn-mem-day"  label="memories · lunch" width={phoneW} height={phoneH}><StaticPhotos dark={false} /></DCArtboard>
          <DCArtboard id="dn-mem-night" label="memories · dinner" width={phoneW} height={phoneH}><StaticPhotos dark={true} /></DCArtboard>
          <DCArtboard id="dn-set-day"  label="settings · lunch" width={phoneW} height={phoneH}><StaticSettings dark={false} /></DCArtboard>
          <DCArtboard id="dn-set-night" label="settings · dinner" width={phoneW} height={phoneH}><StaticSettings dark={true} /></DCArtboard>
        </DCSection>

        {/* ─── iOS · Onboarding & Feed ─────────────────────────────────────── */}
        <DCSection id="ios-onboarding" title="iOS · Welcome &amp; feed" subtitle="The first three screens, then the daily home.">
          <DCArtboard id="onb-1" label="onboarding 01" width={phoneW} height={phoneH}>
            <StaticOnboarding step={0} dark={dark} />
          </DCArtboard>
          <DCArtboard id="onb-2" label="onboarding 02" width={phoneW} height={phoneH}>
            <StaticOnboarding step={1} dark={dark} />
          </DCArtboard>
          <DCArtboard id="onb-3" label="onboarding 03" width={phoneW} height={phoneH}>
            <StaticOnboarding step={2} dark={dark} />
          </DCArtboard>
          <DCArtboard id="home" label="home feed" width={phoneW} height={phoneH}>
            <StaticHome dark={dark} />
          </DCArtboard>
        </DCSection>

        {/* ─── iOS · The mystery loop ──────────────────────────────────────── */}
        <DCSection id="ios-mystery" title="iOS · The mystery loop" subtitle="The detail, the seal, and the just-confirmed moment.">
          <DCArtboard id="detail" label="reservation detail" width={phoneW} height={phoneH}>
            <StaticDetail dark={dark} />
          </DCArtboard>
          <DCArtboard id="rsvp-prompt" label="rsvp · mystery" width={phoneW} height={phoneH}>
            <StaticRSVP phase="prompt" dark={dark} />
          </DCArtboard>
          <DCArtboard id="rsvp-sealed" label="rsvp · sealed" width={phoneW} height={phoneH}>
            <StaticRSVP phase="sealed" dark={dark} />
          </DCArtboard>
          <DCArtboard id="checkin" label="check-in · arriving" width={phoneW} height={phoneH}>
            <StaticCheckIn phase="arriving" dark={dark} />
          </DCArtboard>
          <DCArtboard id="checkin-done" label="check-in · you’re in" width={phoneW} height={phoneH}>
            <StaticCheckIn phase="checked" dark={dark} />
          </DCArtboard>
          <DCArtboard id="create" label="create a table" width={phoneW} height={phoneH}>
            <StaticCreate dark={dark} />
          </DCArtboard>
        </DCSection>

        {/* ─── iOS · After the dinner ──────────────────────────────────────── */}
        <DCSection id="ios-after" title="iOS · After the dinner" subtitle="Reveal, connect, archive — the warmest moments in the loop.">
          <DCArtboard id="reveal" label="reveal" width={phoneW} height={phoneH}>
            <StaticReveal dark={dark} />
          </DCArtboard>
          <DCArtboard id="connect" label="connect" width={phoneW} height={phoneH}>
            <StaticConnect dark={dark} />
          </DCArtboard>
          <DCArtboard id="photos" label="archive · full" width={phoneW} height={phoneH}>
            <StaticPhotos dark={dark} />
          </DCArtboard>
        </DCSection>

        {/* ─── iOS · Memories states ────────────────────────────────────────── */}
        <DCSection id="ios-memories" title="iOS · Memories — the city’s wall" subtitle="Live prototype + four states. Tap chips, tag overlays, or visible avatars to filter. Silhouettes are people who chose privacy.">
          <DCArtboard id="mem-live" label="→ live · tap chips & faces" width={phoneW + 24} height={phoneH + 24} style={{ background: ORBI_LIGHT.bg, padding: 12, boxShadow: highlight ? `0 0 0 2px ${ORBI_LIGHT.terracotta}, 0 24px 56px -20px ${ORBI_LIGHT.terracotta}55` : undefined }}>
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <LiveMemories dark={dark} />
            </div>
          </DCArtboard>
          <DCArtboard id="mem-full" label="memories · gallery" width={phoneW} height={phoneH}>
            <StaticPhotos dark={dark} />
          </DCArtboard>
          <DCArtboard id="mem-restaurant" label="memories · at Lilia" width={phoneW} height={phoneH}>
            <StaticPhotos dark={dark} defaultFilter={{ kind: 'restaurant', value: 'Lilia', label: 'Lilia' }} />
          </DCArtboard>
          <DCArtboard id="mem-person" label="memories · with Naomi" width={phoneW} height={phoneH}>
            <StaticPhotos dark={dark} defaultFilter={{ kind: 'person', value: 'u1', label: 'Naomi K.' }} />
          </DCArtboard>
          <DCArtboard id="mem-occasion" label="memories · for slow brunch" width={phoneW} height={phoneH}>
            <StaticPhotos dark={dark} defaultFilter={{ kind: 'occasion', value: 'slow brunch', label: 'slow brunch' }} />
          </DCArtboard>
          <DCArtboard id="mem-empty" label="memories · first launch" width={phoneW} height={phoneH}>
            <StaticPhotos dark={dark} empty />
          </DCArtboard>
        </DCSection>

        {/* ─── iOS · System screens ────────────────────────────────────────── */}
        <DCSection id="ios-system" title="iOS · System" subtitle="Profile, push notifications, empty state.">
          <DCArtboard id="profile" label="profile" width={phoneW} height={phoneH}>
            <StaticProfile dark={dark} />
          </DCArtboard>
          <DCArtboard id="notifs" label="pings" width={phoneW} height={phoneH}>
            <StaticNotifs dark={dark} />
          </DCArtboard>
          <DCArtboard id="empty" label="empty state" width={phoneW} height={phoneH}>
            <StaticEmpty dark={dark} />
          </DCArtboard>
          <DCArtboard id="push" label="push notification" width={phoneW} height={phoneH}>
            <PushPreview />
          </DCArtboard>
        </DCSection>

        {/* ─── iOS · Settings ────────────────────────────────────────────── */}
        <DCSection id="ios-settings" title="iOS · Settings" subtitle="Privacy, blocked, feed prefs, account. Voice stays warm — &ldquo;when ORBI talks to you&rdquo; over &ldquo;push notifications.&rdquo;">
          <DCArtboard id="settings-full" label="settings · full scroll" width={phoneW} height={phoneH}>
            <StaticSettings dark={dark} />
          </DCArtboard>
          <DCArtboard id="settings-leave" label="leave ORBI · modal" width={phoneW} height={phoneH}>
            <StaticSettings dark={dark} showLeaveModal />
          </DCArtboard>
        </DCSection>

        {/* ─── Android parity ─────────────────────────────────────────────── */}
        <DCSection id="android" title="Android · parity" subtitle="Same brand, Material 3 chrome. Square corners, FAB, bottom nav with active indicator.">
          <DCArtboard id="a-home"   label="android · feed"   width={428} height={910}><AndroidHome /></DCArtboard>
          <DCArtboard id="a-create" label="android · create" width={428} height={910}><AndroidCreate /></DCArtboard>
          <DCArtboard id="a-rsvp"   label="android · mystery"width={428} height={910}><AndroidRSVP /></DCArtboard>
          <DCArtboard id="a-reveal" label="android · reveal" width={428} height={910}><AndroidReveal /></DCArtboard>
        </DCSection>
      </DesignCanvas>

      <TweaksPanel title="ORBI tweaks">
        <TweakSection label="Palette">
          <TweakRadio
            label="accent direction"
            value={paletteName}
            onChange={v => setTweak('palette', v)}
            options={[
              { value: 'orbiweb',   label: 'ORBI web (current)' },
              { value: 'claret',    label: 'Wine + Honey' },
              { value: 'honeywine', label: 'Honey + Wine' },
              { value: 'bordeaux',  label: 'Wine on Linen' },
              { value: 'nolita',    label: 'Terracotta' },
              { value: 'linen',     label: 'Linen (old)' },
            ]} />
          <div style={{ padding: '6px 4px 2px', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, lineHeight: 1.5, color: ORBI_LIGHT.inkMuted, letterSpacing: 0.3 }}>
            {paletteName === 'orbiweb' ? 'bordeaux · ink · lavender · bone — matches orbi-web.' : paletteName === 'claret' ? 'wine surface · burnt terracotta accent, lifted cards. the leather menu.'
              : paletteName === 'honeywine' ? 'honey-amber surface, wine-dark ink. golden hour in the dining room.'
              : paletteName === 'bordeaux' ? 'warm linen surface, deep oxblood accent. light & airy, wine-dark heart.'
              : paletteName === 'nolita' ? 'warm umber dark + linen day · terracotta thread. lunch & dinner.'
              : 'the original warm cream + terracotta · brunch cafe.'}
          </div>
        </TweakSection>
        <TweakSection label="Service">
          <TweakRadio
            label="time of day"
            value={dark ? 'dinner' : 'lunch'}
            onChange={v => setTweak('dark', v === 'dinner')}
            options={[
              { value: 'lunch',  label: 'Lunch (day)' },
              { value: 'dinner', label: 'Dinner (night)' },
            ]} />
          <div style={{ padding: '6px 4px 2px', fontFamily: ORBI_TYPE.mono, fontSize: 9.5, lineHeight: 1.5, color: ORBI_LIGHT.inkMuted, letterSpacing: 0.3 }}>
            same restaurant, two hours. day = linen morning light, night = warm umber.
          </div>
          <TweakToggle label="highlight live prototype" value={highlight} onChange={v => setTweak('showPrototypeRing', v)} />
        </TweakSection>
        <TweakSection label="Jump live prototype to">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6, padding: '4px 0' }}>
            {[
              ['onboarding', 'onboarding'],
              ['login',      'login'],
              ['quiz',       'quiz'],
              ['juno',       'juno'],
              ['search',     'search'],
              ['rate',       'rank a memory'],
              ['rankings',   'starboard'],
              ['mine',       'my calendar'],
              ['calendar',   'explore · calendar'],
              ['home',       'explore'],
              ['map',        'map'],
              ['feed',       'old feed'],
              ['detail',     'detail'],
              ['rsvp',       'mystery rsvp'],
              ['checkin',    'check-in'],
              ['create',     'create'],
              ['reveal',     'reveal'],
              ['connect',    'connect'],
              ['photos',     'memories'],
              ['profile',    'profile'],
              ['notifications', 'pings'],
              ['settings',   'settings'],
              ['empty',      'empty state'],
            ].map(([id, lbl]) => (
              <TweakButton key={id} label={lbl} secondary onClick={() => goToScreen(id)} />
            ))}
          </div>
        </TweakSection>
        <TweakSection label="Reset">
          <TweakButton label="Reset prototype state" onClick={resetProto} />
        </TweakSection>
      </TweaksPanel>
    </>
  );
}

// ─── Static screen wrappers (non-interactive previews for grid) ─────────
const noNav = () => {};
function withFrame(Screen, stateOver, dark) {
  const [s, setS] = React.useState(staticState(stateOver));
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <Screen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
    </IOSDevice>
  );
}

function StaticOnboarding({ step, dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <Onboarding step={step} t={t} onNext={noNav} onSkip={noNav} />
    </IOSDevice>
  );
}

function StaticHome({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState({ screen: 'home' }));
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', position: 'relative' }}>
        <HomeScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
        <TabBar active="home" onNav={noNav} t={t} dark={dark} />
      </div>
    </IOSDevice>
  );
}

function StaticDetail({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState({ screen: 'detail', selectedId: 'r1' }));
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <DetailScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
    </IOSDevice>
  );
}

function StaticRSVP({ phase, dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  // Force phase by setting selectedId then mounting RSVPScreen with a wrapper that pre-sets phase.
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <ForcedRSVP phase={phase} t={t} dark={dark} />
    </IOSDevice>
  );
}

function ForcedRSVP({ phase, t, dark }) {
  // We rebuild a static version that doesn't animate, mirroring RSVPScreen markup.
  const r = seedReservations().find(x => x.id === 'r1');
  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% 35%, ${t.vellum}80, transparent 60%)`, opacity: phase === 'sealed' ? 1 : 0.4 }} />
      <Particles t={t} active={phase === 'sealed'} />

      <div style={{ position: 'absolute', top: 56, left: 16, right: 16, display: 'flex', justifyContent: 'flex-end', zIndex: 5 }}>
        <div style={{ width: 38, height: 38, borderRadius: '50%', background: t.surface, color: t.inkSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IcX size={18} />
        </div>
      </div>

      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 28px 200px' }}>
        <div style={{
          width: '100%', maxWidth: 320, background: t.paper, borderRadius: 8, padding: '38px 30px', position: 'relative',
          boxShadow: phase === 'sealed' ? `0 0 0 1px ${t.terracotta}40, 0 24px 64px -16px ${t.terracotta}55` : `0 24px 56px -16px rgba(42,31,25,0.35)`,
          backgroundImage: `linear-gradient(135deg, ${t.paper}, ${t.surface})`,
        }}>
          <div style={{
            position: 'absolute', top: -22, right: 28, width: 50, height: 50, borderRadius: '50%',
            background: phase === 'sealed' ? t.ember : t.terracotta,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 4px 14px -2px ${t.terracotta}88, inset 1px 1px 2px rgba(255,255,255,0.25)`,
            color: '#fff', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 22, letterSpacing: -1,
            transform: phase === 'sealed' ? 'rotate(-8deg) scale(1.1)' : 'none',
          }}>O</div>
          <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 14 }}>
            {phase === 'sealed' ? 'sealed' : 'pending'} · {r.dateLabel} · {r.time}
          </div>
          {phase === 'sealed' ? (
            <>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 38, lineHeight: 1.0, color: t.ink, letterSpacing: -0.6 }}>
                Your seat<br/>is saved.
              </div>
              <div style={{ marginTop: 18, fontSize: 14.5, color: t.inkSoft, lineHeight: 1.55 }}>
                The table is sealed. You’ll find out who else is there <span style={{ color: t.terracotta, fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 16 }}>at {r.restaurant}.</span>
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
                You won’t see who else confirms.<br/>Everyone meets in person.
              </div>
            </>
          )}
        </div>
        <div style={{ marginTop: 32, display: 'flex', gap: 10 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ width: 36, height: 36, borderRadius: '50%', border: `1.5px dashed ${i === 0 ? t.terracotta : t.inkFaint}`, background: i === 0 && phase === 'sealed' ? t.terracotta : 'transparent', color: i === 0 && phase === 'sealed' ? '#fff' : (i === 0 ? t.terracotta : t.inkFaint), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 16 }}>
              {i === 0 && phase === 'sealed' ? <IcCheck size={16} stroke={2.4} /> : '?'}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 10, fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: t.inkMuted }}>
          you · 3 unknown guests
        </div>
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 36px', background: `linear-gradient(180deg, ${t.bg}00, ${t.bg} 30%)` }}>
        <div style={{ width: '100%', padding: '18px', borderRadius: 999, background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, boxShadow: `0 14px 32px -10px ${t.ink}` }}>
          {phase === 'sealed' ? 'Back to the feed' : <>Yes, save my seat <IcLock size={15} stroke={2.2} /></>}
        </div>
      </div>
    </div>
  );
}

function StaticCreate({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState());
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <CreateScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
    </IOSDevice>
  );
}

function StaticCheckIn({ dark, phase = 'arriving' }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  // Use a wrapper that pre-sets phase by mounting with a key
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <CheckInStaticPhase t={t} dark={dark} phase={phase} />
    </IOSDevice>
  );
}

function CheckInStaticPhase({ t, dark, phase }) {
  // Mirror CheckInScreen but with fixed phase. Read seed directly.
  const r = seedReservations().find(x => x.id === 'r1');
  const arrivedCount = phase === 'checked' ? 3 : 2;
  return (
    <div style={{ height: '100%', background: t.bg, color: t.ink, fontFamily: ORBI_TYPE.sans, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: `url(${r.img}) center/cover` }} />
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(15,11,8,0.55) 0%, rgba(15,11,8,0.35) 30%, ${t.bg} 65%, ${t.bg} 100%)` }} />
      <div style={{ position: 'absolute', top: 56, left: 16, right: 16, display: 'flex', justifyContent: 'space-between', zIndex: 5 }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(15,11,8,0.4)', backdropFilter: 'blur(10px)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IcChevL size={20} />
        </div>
        <div style={{ padding: '8px 14px', borderRadius: 999, background: 'rgba(15,11,8,0.4)', backdropFilter: 'blur(10px)', color: '#fff', fontFamily: ORBI_TYPE.mono, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#5FBF7E', boxShadow: '0 0 8px #5FBF7E' }} />
          you’re here
        </div>
      </div>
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
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '20px 20px 36px' }}>
        <div style={{
          background: t.paper, borderRadius: 22, padding: '22px 22px 20px',
          boxShadow: `0 24px 56px -16px rgba(42,31,25,0.45), 0 1px 0 ${t.hairline}`,
          backgroundImage: `linear-gradient(135deg, ${t.paper}, ${t.surface})`,
          position: 'relative',
        }}>
          <div style={{ position: 'absolute', top: 18, right: 18, display: 'flex', alignItems: 'center', gap: 5 }}>
            {Array.from({ length: r.spots }).map((_, i) => (
              <div key={i} style={{ width: 8, height: 8, borderRadius: '50%', background: i < arrivedCount ? t.terracotta : 'transparent', border: `1.5px solid ${i < arrivedCount ? t.terracotta : t.inkFaint}` }} />
            ))}
          </div>
          {phase === 'arriving' ? (
            <>
              <div style={{ fontFamily: ORBI_TYPE.mono, fontSize: 9.5, letterSpacing: 1.4, textTransform: 'uppercase', color: t.inkMuted, marginBottom: 8 }}>
                ready when you are
              </div>
              <div style={{ fontFamily: ORBI_TYPE.display, fontStyle: 'italic', fontSize: 28, lineHeight: 1.05, color: t.ink, letterSpacing: -0.4 }}>
                Walk in. Tell them<br/>
                <span style={{ color: t.terracotta }}>“I’m with ORBI.”</span>
              </div>
              <div style={{ marginTop: 14, fontSize: 13.5, color: t.inkSoft, lineHeight: 1.5 }}>
                {arrivedCount} of {r.spots} have arrived. Still no names — they’re inside, you’ll see them in a moment.
              </div>
              <div style={{ marginTop: 18, padding: '12px 14px', background: t.vellum, borderRadius: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
                <IcPin size={16} color={t.ember} />
                <div style={{ fontSize: 12.5, color: t.inkSoft, lineHeight: 1.4 }}>
                  {r.restaurant}, {r.neighborhood} · host: <span style={{ color: t.ink, fontFamily: ORBI_TYPE.display, fontStyle: 'italic' }}>{r.host.name}</span>
                </div>
              </div>
              <div style={{ marginTop: 18, width: '100%', padding: '18px', borderRadius: 999, background: t.ink, color: t.paper, fontFamily: ORBI_TYPE.sans, fontSize: 15, fontWeight: 500, textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
                I’m at the door <IcUnlock size={15} stroke={2.2} />
              </div>
            </>
          ) : (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: t.terracotta, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StaticReveal({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState());
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <RevealScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
    </IOSDevice>
  );
}

function StaticConnect({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState());
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <ConnectScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
    </IOSDevice>
  );
}

// Live Memories — interactive Photos screen w/ tab bar, opens directly there
function LiveMemories({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState({ screen: 'photos' }));
  const nav = (screen) => setS(x => ({ ...x, screen }));
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', position: 'relative' }}>
        {s.screen === 'photos' && <PhotosScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {s.screen === 'home'   && <HomeScreen   t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {s.screen === 'profile'&& <ProfileScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        {s.screen === 'notifications' && <NotificationsScreen t={t} dark={dark} nav={nav} state={s} setState={setS} />}
        <TabBar
          active={s.screen === 'photos' ? 'photos' : s.screen === 'home' ? 'home' : s.screen === 'profile' ? 'profile' : s.screen === 'notifications' ? 'notifications' : 'photos'}
          onNav={nav} t={t} dark={dark} />
      </div>
    </IOSDevice>
  );
}

function StaticPhotos({ dark, defaultFilter, empty }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState(empty ? { pastEvents: [] } : {}));
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', position: 'relative' }}>
        <PhotosScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} defaultFilter={defaultFilter} />
        <TabBar active="photos" onNav={noNav} t={t} dark={dark} />
      </div>
    </IOSDevice>
  );
}

function StaticProfile({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState());
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', position: 'relative' }}>
        <ProfileScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
        <TabBar active="profile" onNav={noNav} t={t} dark={dark} />
      </div>
    </IOSDevice>
  );
}

function StaticNotifs({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState());
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', position: 'relative' }}>
        <NotificationsScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
        <TabBar active="notifications" onNav={noNav} t={t} dark={dark} />
      </div>
    </IOSDevice>
  );
}

function StaticEmpty({ dark }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      <div style={{ height: '100%', position: 'relative' }}>
        <EmptyScreen t={t} nav={noNav} />
        <TabBar active="home" onNav={noNav} t={t} dark={dark} />
      </div>
    </IOSDevice>
  );
}

// ─── Push notification preview ──────────────────────────────────────────
function PushPreview() {
  const t = ORBI_LIGHT;
  // iOS-style lock screen with a stack of ORBI push notifications
  return (
    <div style={{ width: 402, height: 874, position: 'relative', background: `url(${ORBI_IMAGES.candle}) center/cover`, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'rgba(15,11,8,0.45)', backdropFilter: 'blur(2px)' }} />
      {/* time / date */}
      <div style={{ position: 'relative', textAlign: 'center', paddingTop: 76, color: '#fff', fontFamily: '-apple-system, system-ui', textShadow: '0 1px 8px rgba(0,0,0,0.4)' }}>
        <div style={{ fontSize: 18, fontWeight: 500, letterSpacing: 0.4 }}>Thursday, November 14</div>
        <div style={{ fontSize: 88, fontWeight: 200, lineHeight: 0.95, letterSpacing: -2, marginTop: 4 }}>7:24</div>
      </div>

      <div style={{ position: 'absolute', left: 12, right: 12, bottom: 130, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <PushCard t={t} app="ORBI" time="now" head="Tonight at 7:30" body="You don’t know who else. We promise to keep it that way." />
        <PushCard t={t} app="ORBI" time="2m ago" head="Your seat is held" body="Sailor confirmed your Saturday brunch." />
        <PushCard t={t} app="ORBI" time="1h ago" head="A seat just filled at Cervo’s" body="One more is open. Still nobody’s name." faded />
      </div>
    </div>
  );
}

function PushCard({ t, app, time, head, body, faded }) {
  return (
    <div style={{
      background: 'rgba(255,250,238,0.78)', backdropFilter: 'blur(24px) saturate(180%)',
      borderRadius: 18, padding: '12px 14px',
      boxShadow: '0 4px 18px rgba(0,0,0,0.18)',
      opacity: faded ? 0.7 : 1,
      transform: faded ? 'scale(0.97)' : 'scale(1)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 20, height: 20, borderRadius: 5, background: t.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', color: t.terracotta }}>
            <IcLogo size={14} />
          </div>
          <span style={{ fontFamily: ORBI_TYPE.sans, fontSize: 12, fontWeight: 600, color: t.ink, letterSpacing: 0.6, textTransform: 'uppercase' }}>{app}</span>
        </div>
        <span style={{ fontFamily: ORBI_TYPE.mono, fontSize: 10, color: t.inkMuted, letterSpacing: 0.3 }}>{time}</span>
      </div>
      <div style={{ fontFamily: ORBI_TYPE.sans, fontSize: 14.5, fontWeight: 500, color: t.ink, letterSpacing: -0.2 }}>
        {head}
      </div>
      <div style={{ fontFamily: ORBI_TYPE.sans, fontSize: 13, color: t.inkSoft, lineHeight: 1.4, marginTop: 2 }}>
        {body}
      </div>
    </div>
  );
}

function StaticSettings({ dark, showLeaveModal = false }) {
  const t = dark ? ORBI_DARK : ORBI_LIGHT;
  const [s, setS] = React.useState(staticState());
  // We have to render SettingsScreen with the modal forced on. The easiest is to
  // mount SettingsScreen, then synchronously open the modal via a tiny ref hack —
  // but since the modal state is local to SettingsScreen, we bake a wrapper.
  return (
    <IOSDevice width={402} height={874} dark={dark}>
      {showLeaveModal ? <SettingsWithModal t={t} dark={dark} /> : <SettingsScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />}
    </IOSDevice>
  );
}

// Wrapper that pre-opens the leave modal — uses an effect to open it on mount.
function SettingsWithModal({ t, dark }) {
  const ref = React.useRef();
  const [s, setS] = React.useState(staticState());
  return (
    <div ref={ref} style={{ height: '100%' }}>
      <SettingsScreen t={t} dark={dark} nav={noNav} state={s} setState={setS} />
      {/* Render the modal as a sibling overlay so the underlying scrolls show through */}
      <LeaveModal t={t} onClose={noNav} onConfirm={noNav} />
    </div>
  );
}

// ─── Mount ─────────────────────────────────────────────────────────────
// app.html sets window.ORBI_APP_ONLY → just the phone, no canvas.
function PhoneOnly() {
  const [dark, setDark] = React.useState(false);
  const [resetFn, setResetFn] = React.useState(null);
  const bg = dark ? '#160810' : '#e9e2d6';
  const btn = { padding: '8px 14px', borderRadius: 999, border: '1px solid rgba(0,0,0,0.15)', background: '#fff', fontFamily: ORBI_TYPE.sans, fontSize: 13, cursor: 'pointer' };
  return (
    <div style={{ minHeight: '100vh', background: bg, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button style={btn} onClick={() => setDark(d => !d)}>{dark ? 'Lunch (day)' : 'Dinner (night)'}</button>
        <button style={btn} onClick={() => { try { localStorage.removeItem('orbi-state'); } catch {} location.reload(); }}>Reset</button>
      </div>
      <LivePrototype dark={dark} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(window.ORBI_APP_ONLY ? <PhoneOnly /> : <App />);

Object.assign(window, { App, LivePrototype, StaticHome, StaticDetail, StaticRSVP, StaticReveal, StaticConnect, StaticPhotos, StaticProfile, StaticNotifs, StaticEmpty, StaticOnboarding, PushPreview });

// ORBI iconography
// Mix style: thin outline (1.5px) for nav + utility, filled for emphasis.
// All glyphs sit in a 24x24 box and accept {size, color, fill}.

const I = ({ size = 24, color = 'currentColor', stroke = 1.6, fill = false, children, viewBox = '0 0 24 24' }) => (
  <svg width={size} height={size} viewBox={viewBox}
       fill={fill ? color : 'none'}
       stroke={fill ? 'none' : color}
       strokeWidth={stroke}
       strokeLinecap="round" strokeLinejoin="round"
       style={{ display: 'block', flexShrink: 0 }}>
    {children}
  </svg>
);

// ─── Nav / utility (outline) ───────────────────────────────
const IcHome     = (p) => <I {...p}><path d="M4 11.5L12 5l8 6.5V19a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1v-7.5z"/></I>;
const IcFeed     = (p) => <I {...p}><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/></I>;
const IcPlus     = (p) => <I {...p}><path d="M12 5v14M5 12h14"/></I>;
const IcCalendar = (p) => <I {...p}><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></I>;
const IcClock    = (p) => <I {...p}><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></I>;
const IcPin      = (p) => <I {...p}><path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></I>;
const IcBell     = (p) => <I {...p}><path d="M6 17V11a6 6 0 1112 0v6l1.5 2H4.5L6 17z"/><path d="M10 21a2 2 0 004 0"/></I>;
const IcGrid     = (p) => <I {...p}><rect x="4" y="4" width="7" height="7" rx="1.2"/><rect x="13" y="4" width="7" height="7" rx="1.2"/><rect x="4" y="13" width="7" height="7" rx="1.2"/><rect x="13" y="13" width="7" height="7" rx="1.2"/></I>;
const IcUser     = (p) => <I {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/></I>;
const IcSearch   = (p) => <I {...p}><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></I>;
const IcSettings = (p) => <I {...p}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.34 1.87l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.7 1.7 0 00-1.87-.34 1.7 1.7 0 00-1.03 1.56V21a2 2 0 11-4 0v-.09a1.7 1.7 0 00-1.11-1.56 1.7 1.7 0 00-1.87.34l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.7 1.7 0 00.34-1.87 1.7 1.7 0 00-1.56-1.03H3a2 2 0 110-4h.09a1.7 1.7 0 001.56-1.11 1.7 1.7 0 00-.34-1.87l-.06-.06a2 2 0 112.83-2.83l.06.06a1.7 1.7 0 001.87.34H9a1.7 1.7 0 001.03-1.56V3a2 2 0 114 0v.09a1.7 1.7 0 001.03 1.56 1.7 1.7 0 001.87-.34l.06-.06a2 2 0 112.83 2.83l-.06.06a1.7 1.7 0 00-.34 1.87V9a1.7 1.7 0 001.56 1.03H21a2 2 0 110 4h-.09a1.7 1.7 0 00-1.56 1.03z"/></I>;
const IcChevR    = (p) => <I {...p}><path d="M9 6l6 6-6 6"/></I>;
const IcChevL    = (p) => <I {...p}><path d="M15 6l-6 6 6 6"/></I>;
const IcChevD    = (p) => <I {...p}><path d="M6 9l6 6 6-6"/></I>;
const IcX        = (p) => <I {...p}><path d="M6 6l12 12M18 6L6 18"/></I>;
const IcCheck    = (p) => <I {...p}><path d="M5 12l5 5L20 7"/></I>;
const IcArrowR   = (p) => <I {...p}><path d="M5 12h14M13 6l6 6-6 6"/></I>;
const IcMore     = (p) => <I {...p}><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></I>;
const IcShare    = (p) => <I {...p}><path d="M12 4v12M7 9l5-5 5 5M5 14v5a1 1 0 001 1h12a1 1 0 001-1v-5"/></I>;
const IcLock     = (p) => <I {...p}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></I>;
const IcUnlock   = (p) => <I {...p}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 017.4-2"/></I>;
const IcEye      = (p) => <I {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></I>;
const IcEyeOff   = (p) => <I {...p}><path d="M3 3l18 18M10.6 6.2A10 10 0 0112 6c6.5 0 10 6 10 6a17 17 0 01-3.2 4M6.6 6.6A17 17 0 002 12s3.5 7 10 7c1.4 0 2.7-.3 3.8-.7"/><path d="M9.5 9.5a3.5 3.5 0 005 5"/></I>;
const IcCamera   = (p) => <I {...p}><path d="M3 8.5h3.5l1.5-2.5h8l1.5 2.5H21v11H3v-11z"/><circle cx="12" cy="13.5" r="3.5"/></I>;
const IcLogo     = (p) => <I {...p}><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/></I>;
const IcOrbit    = (p) => <I {...p}><ellipse cx="12" cy="12" rx="9" ry="3.5" transform="rotate(-20 12 12)"/><circle cx="20" cy="9" r="1.6" fill="currentColor" stroke="none"/></I>;
const IcChair    = (p) => <I {...p}><path d="M7 14V8a3 3 0 013-3h4a3 3 0 013 3v6M5 14h14v3H5zM7 17v3M17 17v3"/></I>;

// ─── Emphasis (filled) ─────────────────────────────────────
const IcSparkleF = (p) => <I {...p} fill><path d="M12 2l1.8 5.4a4 4 0 002.8 2.8L22 12l-5.4 1.8a4 4 0 00-2.8 2.8L12 22l-1.8-5.4a4 4 0 00-2.8-2.8L2 12l5.4-1.8a4 4 0 002.8-2.8L12 2z"/></I>;
const IcDotF     = (p) => <I {...p} fill><circle cx="12" cy="12" r="4"/></I>;
const IcCircleF  = (p) => <I {...p} fill><circle cx="12" cy="12" r="9"/></I>;
const IcSeatF    = (p) => <I {...p} fill><path d="M7 14V8a3 3 0 013-3h4a3 3 0 013 3v6h2v3H5v-3z"/></I>;
const IcMoonF    = (p) => <I {...p} fill><path d="M20 14.5A8 8 0 119.5 4 7 7 0 0020 14.5z"/></I>;
const IcFlameF   = (p) => <I {...p} fill><path d="M12 2c0 4-5 6-5 11a5 5 0 0010 0c0-2-1-3-2-4 0 1-1 2-2 2 1-3 1-6-1-9z"/></I>;
const IcHeartF   = (p) => <I {...p} fill><path d="M12 21s-7-4.5-9.5-9C.5 8 3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.5 4 4.5 8-2.5 4.5-9.5 9-9.5 9z"/></I>;

// ─── Venue kinds (outline) ─────────────────────────────────
const IcGlass  = (p) => <I {...p}><path d="M6 3h12l-1.4 7.5a4.6 4.6 0 01-9.2 0L6 3zM12 15v5M8.5 20h7"/></I>;
const IcCup    = (p) => <I {...p}><path d="M5 8h11v4.5a4.5 4.5 0 01-4.5 4.5h-2A4.5 4.5 0 015 12.5V8z"/><path d="M16 9.5h1.8a2.2 2.2 0 010 4.4H16M6.5 3.5v1.6M10 3.5v1.6"/></I>;
const IcScreen = (p) => <I {...p}><rect x="3" y="5" width="18" height="11.5" rx="1.6"/><path d="M8.5 20.5h7M12 16.5v4"/></I>;
const IcRun    = (p) => <I {...p}><circle cx="15" cy="4.4" r="1.9"/><path d="M5.4 20l3.3-4.5 2.3-1.7-1.2-4.2-3.4 1.7M10.3 9.6l3.8 1.3 1.3 3.4 3.4 1.2M13.6 14.3l-.9 5.7"/></I>;

// Mini avatar — circular image
const Avatar = ({ src, size = 32, ring = false, ringColor = '#B8553A', style = {} }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%',
    background: '#e0d4bf url(' + src + ') center/cover',
    boxShadow: ring ? `0 0 0 2px ${ringColor}, 0 0 0 4px rgba(255,255,255,0.7)` : '0 0 0 1px rgba(42,31,25,0.08)',
    flexShrink: 0, ...style,
  }} />
);

// Empty seat marker — silhouette where an avatar would be (mystery)
const EmptySeat = ({ size = 32, color = '#B8553A', bg = 'transparent', style = {} }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%',
    border: `1.5px dashed ${color}`,
    background: bg,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color, fontFamily: ORBI_TYPE.display, fontStyle: 'italic',
    fontSize: size * 0.4, opacity: 0.85,
    flexShrink: 0, ...style,
  }}>?</div>
);

Object.assign(window, {
  IcHome, IcFeed, IcPlus, IcCalendar, IcClock, IcPin, IcBell, IcGrid, IcUser, IcSearch,
  IcSettings, IcChevR, IcChevL, IcChevD, IcX, IcCheck, IcArrowR, IcMore, IcShare,
  IcLock, IcUnlock, IcEye, IcEyeOff, IcCamera, IcLogo, IcOrbit, IcChair,
  IcSparkleF, IcDotF, IcCircleF, IcSeatF, IcMoonF, IcFlameF, IcHeartF,
  IcGlass, IcCup, IcScreen, IcRun,
  Avatar, EmptySeat,
});

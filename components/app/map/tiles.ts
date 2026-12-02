import L from "leaflet";

// Map tiles. Default: OpenStreetMap's own tiles (no key), darkened with a CSS filter to match the app.
// To use another provider later (e.g. a dark style with a key), set NEXT_PUBLIC_MAP_TILE_URL and
// NEXT_PUBLIC_MAP_ATTRIBUTION; those are drawn as they are, with no filter.
const CUSTOM = process.env.NEXT_PUBLIC_MAP_TILE_URL;
export const TILE_URL = CUSTOM || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTRIBUTION = CUSTOM
  ? process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || ""
  : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
/** options for every tile layer: the dark filter only applies to the default tiles */
export const TILE_OPTIONS = { attribution: TILE_ATTRIBUTION, maxZoom: 19, className: CUSTOM ? "" : "orbi-tiles-dark" };
export const NYC: [number, number] = [40.7357, -73.9772];

/**
 * A photo pin: the plan's cover in a rounded square (category colour when there is no cover),
 * a bone border, lavender when selected. Only plain https urls without quotes or brackets are used,
 * since the url goes into markup.
 */
export function photoPinIcon(thumb: string | null, color: string, selected = false) {
  const size = selected ? 52 : 44;
  const safe = thumb && /^https:\/\/[^\s"'()<>\\]+$/.test(thumb) ? thumb : null;
  const bg = safe ? `${color} url(${safe}) center/cover` : color;
  return L.divIcon({
    className: "orbi-pin",
    iconSize: [size, size + 8],
    iconAnchor: [size / 2, size + 8],
    html: `<div style="position:relative;width:${size}px;height:${size + 8}px"><div style="width:${size}px;height:${size}px;border-radius:13px;border:3px solid ${selected ? "#8FA3F5" : "#F4F1F1"};background:${bg};box-shadow:0 8px 18px -8px rgba(0,0,0,.7)"></div><div style="position:absolute;left:50%;bottom:0;width:10px;height:10px;margin-left:-5px;transform:rotate(45deg);background:${selected ? "#8FA3F5" : "#F4F1F1"};border-radius:2px;z-index:-1"></div></div>`,
  });
}

/** A drawn pin in a category colour. Plain markup, no images, so nothing breaks in the bundle. */
export function pinIcon(color: string, ink: string, selected = false) {
  const size = selected ? 40 : 32;
  return L.divIcon({
    className: "orbi-pin",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    html: `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="M12 23c-4.6-5.4-7.5-9-7.5-13a7.5 7.5 0 0 1 15 0c0 4-2.9 7.6-7.5 13z" fill="${color}" stroke="#0E0C0D" stroke-width="1.4"/><circle cx="12" cy="10" r="2.8" fill="${ink}"/></svg>`,
  });
}

import "server-only";
import type { Store } from "@/lib/app/store";
import type { ExperienceSummary, NewPlan, PlanStatus, PlanTeaser, PlanView, Popular } from "@/lib/app/types";

/**
 * Demo data, used only when Supabase keys are not set. Lives in server memory,
 * resets on restart, and follows the same rules as supabase/app.sql so the
 * preview behaves like the real thing. Everyone here is an example.
 */
type DemoPlan = NewPlan & { id: string; hostId: string; rsvps: string[]; photos: { id: string; url: string }[]; shareSlug?: string; checkins?: string[] };

type DemoState = {
  me: { id: string; firstName: string | null; inviteCode: string; photoUrl: string | null; bio: string | null; neighborhood: string | null; appearInPicks: boolean; since: string };
  blocked: string[];
  lists: import("@/lib/app/types").PlaceList[];
  people: Record<string, string>;
  connections: string[];
  mutualsWithMe: Record<string, number>;
  plans: DemoPlan[];
  /** keep-in-orbit picks, keyed "planId:picker" */
  picks: Record<string, string[]>;
  prefs: import("@/lib/app/types").Prefs | null;
  memories: (import("@/lib/app/types").NewMemory & { id: string; createdBy: string; accepted: string[]; pending: string[]; photos: { id: string; url: string }[]; ratings?: Record<string, number> })[];
};

const ME = "me";
const hours = (h: number) => new Date(Date.now() + h * 3600_000).toISOString();
/** a day from today at a New York clock time (demo only; assumes standard time, UTC-5) */
const nyAt = (days: number, hour: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hour + 5, 0, 0, 0);
  return d.toISOString();
};

function seed(): DemoState {
  return {
    me: { id: ME, firstName: "alex", inviteCode: "demo4orbi", photoUrl: null, bio: "always up for a wednesday dinner. will travel for handmade pasta.", neighborhood: "carroll gardens", appearInPicks: true, since: new Date(Date.now() - 150 * 86400_000).toISOString() },
    blocked: [],
    lists: [
      { id: "l-try", name: "want to try", places: [
        { id: "lp-1", listId: "l-try", name: "Sey Coffee", neighborhood: "bushwick", category: "coffee", note: "the light roast everyone talks about", sourceUrl: null },
        { id: "lp-2", listId: "l-try", name: "Attaboy", neighborhood: "lower east side", category: "bar", note: "no menu, tell them a mood", sourceUrl: null },
        { id: "lp-3", listId: "l-try", name: "Little Island", neighborhood: "meatpacking", category: "park", note: null, sourceUrl: null },
        { id: "lp-4", listId: "l-try", name: "Dumbo House", neighborhood: "dumbo", category: "gem", note: "from a tiktok", sourceUrl: "https://www.tiktok.com/@nyc/video/1" },
      ] },
      { id: "l-date", name: "for a birthday", places: [
        { id: "lp-5", listId: "l-date", name: "Don Angie", neighborhood: "west village", category: "restaurant", note: "pinwheel lasagna", sourceUrl: null },
      ] },
    ],
    people: {
      lena: "Lena", marcus: "Marcus", iris: "Iris", theo: "Theo", sofia: "Sofia", naomi: "Naomi", eva: "Eva",
      diego: "Diego", priya: "Priya", tess: "Tess", june: "June", mira: "Mira", daniel: "Daniel", mara: "Mara",
      jules: "Jules", aria: "Aria", em: "Em", sam: "Sam", otto: "Otto", kit: "Kit", faye: "Faye",
    },
    connections: ["lena", "marcus", "iris", "theo", "sofia", "naomi", "diego", "priya", "tess", "june", "mira", "daniel", "aria", "sam"],
    // friends each person has in common with you (example numbers)
    mutualsWithMe: {
      lena: 42, marcus: 18, iris: 9, theo: 65, sofia: 23, naomi: 31, eva: 0, diego: 12, priya: 27, tess: 8, june: 3,
      mira: 15, daniel: 21, mara: 6, jules: 4, aria: 11, em: 7, sam: 19, otto: 5, kit: 2, faye: 9,
    },
    // eva was at the comedy show and already picked you; pick her back and you connect
    picks: { "p-past:eva": [ME] },
    // lena added a memory with you; accept it to see it (shows the consent flow)
    memories: [
      { id: "m-vc1", createdBy: "lena", kind: "dinner", place: "Via Carota, West Village", happenedOn: new Date(Date.now() - 5 * 86400_000).toISOString().slice(0, 10), note: "birthday dinner. the cacio e pepe lived up to it.", tagged: ["naomi", "theo"], accepted: ["naomi", "theo"], pending: [], photos: [{ id: "mp-vc1", url: "/demo/comedy.jpg" }], ratings: { lena: 5, naomi: 5, theo: 4 } },
      { id: "m-vc2", createdBy: "sofia", kind: "dinner", place: "via carota", happenedOn: new Date(Date.now() - 16 * 86400_000).toISOString().slice(0, 10), note: "", tagged: ["marcus", "iris", "lena"], accepted: ["marcus", "iris", "lena"], pending: [], photos: [], ratings: { sofia: 5, marcus: 4, iris: 5, lena: 5 } },
      { id: "m-vc3", createdBy: ME, kind: "dinner", place: "Via Carota", happenedOn: new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10), note: "the first time.", tagged: ["iris"], accepted: ["iris"], pending: [], photos: [], ratings: { iris: 4 } },
      { id: "m-run1", createdBy: "marcus", kind: "run", place: "Central Park loop", happenedOn: new Date(Date.now() - 4 * 86400_000).toISOString().slice(0, 10), note: "saturday 6 miles, then bagels.", tagged: ["theo", "iris", ME], accepted: ["theo", "iris", ME], pending: [], photos: [{ id: "mp-r1", url: "/demo/run.jpg" }], ratings: { marcus: 5, theo: 5, iris: 4 } },
      { id: "m-run2", createdBy: "theo", kind: "run", place: "Brooklyn Bridge Park", happenedOn: new Date(Date.now() - 11 * 86400_000).toISOString().slice(0, 10), note: "", tagged: ["sofia", "naomi"], accepted: ["sofia", "naomi"], pending: [], photos: [], ratings: { theo: 5, sofia: 4, naomi: 5 } },
      // memories from the ORBI design: lilia, wildair, misi, claud, don angie
      { id: "m-lilia", createdBy: "naomi", kind: "dinner", occasion: "a quiet night", neighborhood: "williamsburg", place: "Lilia, Williamsburg", happenedOn: new Date(Date.now() - 4 * 86400_000).toISOString().slice(0, 10), note: "the table forgot what time it was.", tagged: ["daniel", "iris", ME], accepted: ["daniel", "iris", ME], pending: [], photos: [{ id: "mp-li1", url: "/demo/comedy.jpg" }, { id: "mp-li2", url: "/demo/gallery.jpg" }], ratings: { naomi: 5, daniel: 5, iris: 4 } },
      { id: "m-wildair", createdBy: "theo", kind: "drinks", occasion: "after-work", neighborhood: "lower east side", place: "Wildair, Lower East Side", happenedOn: new Date(Date.now() - 19 * 86400_000).toISOString().slice(0, 10), note: "natural wine, small plates, big laughs.", tagged: ["mara", "jules"], accepted: ["mara", "jules"], pending: [], photos: [], ratings: { theo: 4, mara: 5, jules: 4 } },
      { id: "m-misi", createdBy: "aria", kind: "dinner", occasion: "long lunch", neighborhood: "williamsburg", place: "Misi, Williamsburg", happenedOn: new Date(Date.now() - 28 * 86400_000).toISOString().slice(0, 10), note: "", tagged: [ME, "daniel", "em", "naomi"], accepted: [ME, "daniel", "em", "naomi"], pending: [], photos: [{ id: "mp-mi1", url: "/demo/run.jpg" }], ratings: { aria: 5, daniel: 4, em: 5, naomi: 5 } },
      { id: "m-claud", createdBy: "sam", kind: "party", occasion: "someone's birthday", neighborhood: "east village", place: "Claud, East Village", happenedOn: new Date(Date.now() - 42 * 86400_000).toISOString().slice(0, 10), note: "otto's birthday. the dessert came with sparklers.", tagged: ["otto", "kit"], accepted: ["otto", "kit"], pending: [], photos: [], ratings: { sam: 5, otto: 5, kit: 4 } },
      { id: "m-lilia2", createdBy: ME, kind: "brunch", occasion: "slow brunch", neighborhood: "williamsburg", place: "Lilia", happenedOn: new Date(Date.now() - 55 * 86400_000).toISOString().slice(0, 10), note: "", tagged: ["theo", "mara"], accepted: ["theo", "mara"], pending: [], photos: [], ratings: { theo: 4, mara: 4 } },
      { id: "m-donangie", createdBy: "sam", kind: "dinner", occasion: "long lunch", neighborhood: "west village", place: "Don Angie, West Village", happenedOn: new Date(Date.now() - 69 * 86400_000).toISOString().slice(0, 10), note: "pinwheel lasagna for the table.", tagged: ["aria", "faye", ME], accepted: ["aria", "faye", ME], pending: [], photos: [], ratings: { sam: 5, aria: 4, faye: 5, [ME]: 5 } },
      { id: "m-theo", createdBy: "theo", kind: "gallery", place: "Dia Beacon", happenedOn: new Date(Date.now() - 20 * 86400_000).toISOString().slice(0, 10), note: "a whole day, one train ride.", tagged: ["sofia"], accepted: ["sofia"], pending: [], photos: [{ id: "mp-t1", url: "/demo/gallery.jpg" }, { id: "mp-t2", url: "/demo/run.jpg" }] },
      { id: "m-lena", createdBy: "lena", kind: "brunch", place: "Sunday in Brooklyn", happenedOn: new Date(Date.now() - 12 * 86400_000).toISOString().slice(0, 10), note: "the pancakes were worth the line.", tagged: [ME, "naomi"], accepted: ["naomi"], pending: [ME], photos: [{ id: "mp-l1", url: "/demo/comedy.jpg" }] },
    ],
    prefs: { kinds: ["run", "gallery", "sauna"], times: ["weekend-morning", "weekend-afternoon"], areas: ["brooklyn"], topics: ["finance"], groupSize: "small" },
    plans: [
      // happening now: the reveal
      { id: "p-dinner", hostId: "lena", checkins: ["lena", "theo"], occasion: "after-work", kind: "dinner", place: "Estela, Nolita", note: "late dinner, I've had this one saved for months.", startsAt: hours(-0.3), openSpots: 3, bringing: 0, rsvps: [ME, "theo", "naomi"], lat: 40.7212, lng: -73.9952, neighborhood: "nolita", priceLevel: 3, photos: [] },
      // you're in, filling up
      { id: "p-run", hostId: "marcus", occasion: "morning run club", kind: "run", place: "East River loop", note: "easy 5k pace. coffee after.", startsAt: nyAt(3, 8), openSpots: 4, bringing: 0, rsvps: [ME, "iris"], lat: 40.7108, lng: -73.9772, neighborhood: "lower east side", priceLevel: 0, photos: [] },
      // open to you
      { id: "p-paint", hostId: "iris", kind: "painting", place: "Brooklyn Brush, Williamsburg", note: "", startsAt: nyAt(2, 19), openSpots: 4, bringing: 0, rsvps: ["theo", "sofia"], lat: 40.7181, lng: -73.9578, neighborhood: "williamsburg", priceLevel: 2, photos: [] },
      { id: "p-supper", hostId: "sofia", occasion: "no plans, no agenda", kind: "dinner", place: "Supper club, Bed-Stuy", note: "long table, family style. bring nothing.", startsAt: nyAt(5, 20), openSpots: 6, bringing: 0, rsvps: ["lena", "marcus", "naomi", "iris"], lat: 40.6872, lng: -73.9418, neighborhood: "bed-stuy", priceLevel: 2, photos: [] },
      { id: "p-net", hostId: "marcus", kind: "networking", topic: "finance", place: "Bryant Park Grill, Midtown", note: "breakfast before the markets open. buy-side, banks, anyone curious.", startsAt: nyAt(2, 8), openSpots: 4, bringing: 0, rsvps: ["sofia", "lena"], lat: 40.7536, lng: -73.9832, neighborhood: "midtown", priceLevel: 1, photos: [] },
      { id: "p-sauna", hostId: "theo", kind: "sauna", place: "Bathhouse, Flatiron", note: "cold plunge is optional. mostly.", startsAt: nyAt(4, 17), openSpots: 3, bringing: 0, rsvps: [], lat: 40.7411, lng: -73.9897, neighborhood: "flatiron", priceLevel: 2, photos: [] },
      { id: "p-gallery", hostId: "sofia", kind: "gallery", place: "Chelsea, 24th st openings", note: "bringing my roommate, she knows everyone at these.", startsAt: nyAt(3, 18), openSpots: 3, bringing: 1, rsvps: ["naomi"], lat: 40.7479, lng: -74.0047, neighborhood: "chelsea", priceLevel: 0, photos: [] },
      // made from links, around manhattan and brooklyn (the map)
      { id: "p-pasta", hostId: "lena", occasion: "something to celebrate", kind: "dinner", title: "pasta bar in the west village", place: "Via Carota, Grove St", neighborhood: "west village", lat: 40.7331, lng: -74.0037, priceLevel: 2, costNote: "about $45 each", sourceUrl: "https://www.tiktok.com/@pastagirl.nyc/video/1", sourceAuthor: "@pastagirl.nyc", note: "saw this and couldn't stop thinking about the cacio e pepe.", startsAt: nyAt(2, 20), openSpots: 3, bringing: 0, minPeople: 4, rsvps: ["theo", "naomi"], photos: [], shareSlug: "pasta-demo" },
      { id: "p-study", hostId: "naomi", kind: "study", title: "finals study session", place: "Butler Library, 3rd floor", neighborhood: "morningside heights", lat: 40.8064, lng: -73.9632, priceLevel: 0, note: "quiet hours, then tacos.", startsAt: nyAt(1, 14), openSpots: 4, bringing: 0, minPeople: 3, rsvps: ["iris"], photos: [] },
      { id: "p-uws", hostId: "theo", kind: "run", title: "riverside sunset run", place: "Riverside Park at 79th", neighborhood: "upper west side", lat: 40.7843, lng: -73.9845, priceLevel: 0, note: "6 miles, chatty pace.", startsAt: nyAt(1, 18), openSpots: 5, bringing: 0, minPeople: 3, rsvps: ["sofia", "marcus"], photos: [] },
      { id: "p-met", hostId: "iris", kind: "gallery", title: "the met after work", place: "The Met, 5th Ave", neighborhood: "upper east side", lat: 40.7794, lng: -73.9632, priceLevel: 1, costNote: "pay what you wish for ny residents", note: "", startsAt: nyAt(4, 18), openSpots: 4, bringing: 0, minPeople: 4, rsvps: ["lena", "theo"], photos: [] },
      { id: "p-soccer", hostId: "marcus", occasion: "watching the match", kind: "sport", title: "pickup soccer", place: "McCarren Park turf", neighborhood: "williamsburg", lat: 40.7205, lng: -73.9515, priceLevel: 0, note: "bring a light and a dark shirt.", startsAt: nyAt(5, 10), openSpots: 9, bringing: 0, minPeople: 8, rsvps: ["theo", "lena", "iris"], photos: [] },
      { id: "p-cook", hostId: "sofia", kind: "class", title: "handmade dumpling class", place: "Home Cooking NY, 117 W 26th", neighborhood: "midtown", lat: 40.7454, lng: -73.9925, priceLevel: 3, costNote: "$95, ingredients included", sourceUrl: "https://www.instagram.com/reel/demo", sourceAuthor: "@homecookingny", note: "", startsAt: nyAt(6, 19), openSpots: 5, bringing: 1, minPeople: 4, rsvps: ["naomi", "marcus"], photos: [] },
      // from the ORBI design: dinners, a round of drinks, a run club, the match, coffee
      { id: "p-sailor", hostId: "marcus", kind: "brunch", occasion: "slow brunch", title: "sailor", place: "Sailor, Fort Greene", neighborhood: "fort greene", lat: 40.6897, lng: -73.9726, priceLevel: 2, note: "no agenda. the kind of lunch that becomes dinner.", startsAt: nyAt(3, 13), openSpots: 5, bringing: 0, minPeople: 3, rsvps: ["lena", "june"], photos: [] },
      { id: "p-match", hostId: "diego", kind: "sport", occasion: "watching the match", title: "the quarterfinal at banter", place: "Banter Bar, Williamsburg", neighborhood: "williamsburg", lat: 40.7142, lng: -73.9614, priceLevel: 1, note: "world cup quarterfinal. arrive early, the good seats go fast.", startsAt: nyAt(4, 11), openSpots: 7, bringing: 0, minPeople: 4, rsvps: ["theo", "sam", "marcus", "aria"], photos: [] },
      { id: "p-attaboy", hostId: "priya", kind: "drinks", occasion: "a round of drinks", title: "a mood at attaboy", place: "Attaboy, Lower East Side", neighborhood: "lower east side", lat: 40.7191, lng: -73.9905, priceLevel: 2, note: "no menu, just tell the bartender a mood. bring yours.", startsAt: nyAt(2, 21), openSpots: 3, bringing: 0, minPeople: 3, rsvps: ["mira"], photos: [] },
      { id: "p-mccarren", hostId: "tess", kind: "run", occasion: "morning run club", title: "mccarren run club", place: "McCarren Park track", neighborhood: "greenpoint", lat: 40.7213, lng: -73.9497, priceLevel: 0, note: "easy 5k, coffee after. pace is conversational, nobody gets dropped.", startsAt: nyAt(3, 8), openSpots: 9, bringing: 0, minPeople: 4, rsvps: ["daniel", "iris", "sam"], photos: [] },
      { id: "p-foulwitch", hostId: "theo", kind: "dinner", occasion: "long lunch", title: "foul witch", place: "Foul Witch, East Village", neighborhood: "east village", lat: 40.7287, lng: -73.9838, priceLevel: 3, note: "the table is full. next one drops sunday.", startsAt: nyAt(1, 20), openSpots: 3, bringing: 0, minPeople: 3, rsvps: ["lena", "aria", "priya"], photos: [] },
      { id: "p-sey", hostId: "june", kind: "brunch", occasion: "new in the city", title: "flat whites at sey", place: "Sey Coffee, Bushwick", neighborhood: "bushwick", lat: 40.7069, lng: -73.9235, priceLevel: 1, note: "new here, learning the neighborhoods one flat white at a time.", startsAt: nyAt(4, 10), openSpots: 3, bringing: 0, minPeople: 3, rsvps: ["mira"], photos: [] },
      { id: "p-croc", hostId: "mira", kind: "dinner", occasion: "a quiet night", title: "le crocodile", place: "Le Crocodile, Williamsburg", neighborhood: "williamsburg", lat: 40.7208, lng: -73.9617, priceLevel: 3, note: "looking for warm conversation, not loud company.", startsAt: nyAt(4, 19), openSpots: 3, bringing: 0, minPeople: 3, rsvps: [], photos: [] },
      { id: "p-pottery", hostId: "aria", kind: "class", occasion: "something to celebrate", title: "wheel night", place: "BKLYN Clay, Williamsburg", neighborhood: "williamsburg", lat: 40.7185, lng: -73.9573, priceLevel: 2, costNote: "$65, clay and firing included", note: "first time on the wheel for most of us. that's the point.", startsAt: nyAt(6, 18), openSpots: 5, bringing: 0, minPeople: 4, rsvps: ["june", "kit"], photos: [] },
      { id: "p-hike", hostId: "daniel", kind: "hike", occasion: "no plans, no agenda", title: "breakneck ridge", place: "Breakneck Ridge trailhead, Cold Spring", neighborhood: "hudson valley", priceLevel: 0, costNote: "metro-north, about $30 round trip", note: "the 8:43 from grand central. snacks on me.", startsAt: nyAt(5, 8), openSpots: 5, bringing: 0, minPeople: 4, rsvps: ["tess", "sam", "otto"], photos: [] },
      { id: "p-comedy", hostId: "sam", kind: "show", occasion: "after-work", title: "late show at the cellar", place: "Comedy Cellar, Greenwich Village", neighborhood: "greenwich village", lat: 40.7302, lng: -74.0005, priceLevel: 2, costNote: "$25 + 2 items", note: "", startsAt: nyAt(2, 22), openSpots: 4, bringing: 1, minPeople: 4, rsvps: ["diego"], photos: [] },
      // not in your orbit: never shown in the app. its link (/p/dumplings-demo) shows how a friend of a friend joins
      { id: "p-hidden", hostId: "eva", kind: "dinner", title: "dumplings in chinatown", place: "Nom Wah Tea Parlor", neighborhood: "chinatown", lat: 40.7142, lng: -73.9981, priceLevel: 1, costNote: "cash is easiest", note: "", startsAt: nyAt(2, 19), openSpots: 3, bringing: 0, minPeople: 3, rsvps: [], photos: [], shareSlug: "dumplings-demo" },
      // past
      { id: "p-past", hostId: "naomi", kind: "show", place: "Comedy Cellar", note: "", startsAt: nyAt(-3, 21), openSpots: 4, bringing: 0, rsvps: [ME, "lena", "marcus", "eva"], photos: [{ id: "ph-c", url: "/demo/comedy.jpg" }] },
      { id: "p-past2", hostId: "theo", kind: "run", place: "Williamsburg Bridge loop", note: "", startsAt: nyAt(-10, 8), openSpots: 4, bringing: 0, rsvps: [ME, "marcus", "iris"], photos: [{ id: "ph-r", url: "/demo/run.jpg" }] },
      { id: "p-past3", hostId: "iris", kind: "gallery", place: "Dia Beacon", note: "", startsAt: nyAt(-24, 13), openSpots: 3, bringing: 0, rsvps: [ME, "sofia", "naomi"], photos: [{ id: "ph-g", url: "/demo/gallery.jpg" }] },
      // didn't reach 3: gone
      { id: "p-off", hostId: "lena", kind: "brunch", place: "a brunch that didn't happen", note: "", startsAt: nyAt(-2, 11), openSpots: 3, bringing: 0, rsvps: [ME], photos: [] },
    ],
  };
}

const g = globalThis as unknown as { __orbiDemo?: DemoState };
const state = () => (g.__orbiDemo ??= seed());

const connected = (a: string, b: string) => a === ME ? state().connections.includes(b) : b === ME ? state().connections.includes(a) : false;

function status(p: DemoPlan): PlanStatus | "off" {
  const start = new Date(p.startsAt).getTime();
  const now = Date.now();
  const need = (p.minPeople ?? 3) - 1;
  const count = p.rsvps.length + p.bringing;
  if (now < start) return count < need ? "open" : "on";
  if (count < need) return "off";
  return now < start + 6 * 3600_000 ? "live" : "past";
}

function view(p: DemoPlan): PlanView {
  return {
    id: p.id, kind: p.kind, place: p.place, note: p.note || null, startsAt: p.startsAt, openSpots: p.openSpots,
    taken: p.rsvps.length, bringing: p.bringing, topic: p.topic ?? null, isHost: p.hostId === ME, joined: p.rsvps.includes(ME), status: status(p) as PlanStatus,
    title: p.title ?? null, shareSlug: slugOf(p), sourceUrl: p.sourceUrl ?? null, sourceAuthor: p.sourceAuthor ?? null,
    thumbnailUrl: p.thumbnailUrl ?? null, lat: p.lat ?? null, lng: p.lng ?? null, neighborhood: p.neighborhood ?? null,
    priceLevel: p.priceLevel ?? null, costNote: p.costNote ?? null, minPeople: p.minPeople ?? 3,
    occasion: p.occasion ?? null, hostMutuals: p.hostId === ME ? null : state().mutualsWithMe[p.hostId] ?? 0,
    arrived: checkinsOf(p).length, meCheckedIn: checkinsOf(p).includes(ME),
  };
}

/** who checked in. plans that already happened count everyone in them as arrived. */
function checkinsOf(p: DemoPlan) {
  if (p.checkins) return p.checkins;
  return new Date(p.startsAt).getTime() < Date.now() - 6 * 3600_000 ? [p.hostId, ...p.rsvps] : [];
}

const slugOf = (p: DemoPlan) => p.shareSlug ?? `${p.id.replace(/^p-/, "")}-demo`;

function teaserOf(p: DemoPlan): PlanTeaser | null {
  const st = status(p);
  if (st !== "open" && st !== "on" && st !== "live") return null;
  return {
    title: p.title ?? null, kind: p.kind, topic: p.topic ?? null, place: p.place, neighborhood: p.neighborhood ?? null, note: p.note || null,
    startsAt: p.startsAt, lat: p.lat ?? null, lng: p.lng ?? null, thumbnailUrl: p.thumbnailUrl ?? null, sourceAuthor: p.sourceAuthor ?? null,
    priceLevel: p.priceLevel ?? null, costNote: p.costNote ?? null, going: 1 + p.rsvps.length + p.bringing, minPeople: p.minPeople ?? 3,
    maxPeople: 1 + p.bringing + p.openSpots, status: st, hostMutuals: p.hostId === ME ? null : state().mutualsWithMe[p.hostId] ?? 0,
    isHost: p.hostId === ME, joined: p.rsvps.includes(ME), connected: p.hostId === ME || connected(p.hostId, ME),
  };
}

function visible(p: DemoPlan) {
  const st = status(p);
  if (st === "off") return false;
  if (p.hostId !== ME && state().blocked.includes(p.hostId)) return false;
  if (p.hostId === ME || p.rsvps.includes(ME)) return true;
  return connected(p.hostId, ME) && new Date(p.startsAt).getTime() > Date.now();
}

const find = (id: string) => {
  const p = state().plans.find((x) => x.id === id);
  if (!p || !visible(p)) throw new Error("plan not found");
  return p;
};

function memView(m: DemoState["memories"][number], invitedBy: string | null) {
  const names = [m.createdBy, ...m.accepted].filter((u) => u !== ME).map((u) => nameOf(u)).sort();
  return {
    id: m.id, kind: m.kind, place: m.place, happenedOn: m.happenedOn, note: m.note || null, isMine: m.createdBy === ME,
    withNames: names, waiting: m.createdBy === ME ? m.pending.length : 0, invitedBy, inIt: inMemory(m),
    placeKey: placeKey(m.place), ...summary([m]), myRating: m.ratings?.[ME] ?? null,
    occasion: m.occasion ?? null, neighborhood: m.neighborhood ?? null,
    withIds: [m.createdBy, ...m.accepted].filter((u) => u !== ME).sort((a, b) => nameOf(a).localeCompare(nameOf(b))),
  };
}

/** same as the place_key column: the part before the first comma, lowercase, single spaces */
const placeKey = (place: string) => place.split(",")[0].trim().toLowerCase().replace(/\s+/g, " ");

/** same as rating_summary(): every rating counts once; nothing below 3 different people */
function summary(ms: { ratings?: Record<string, number> }[]) {
  const all = ms.flatMap((m) => Object.entries(m.ratings ?? {}));
  const people = new Set(all.map(([u]) => u)).size;
  if (people < 3) return { rating: null, ratings: null };
  return { rating: Math.round((all.reduce((t, [, v]) => t + v, 0) / all.length) * 10) / 10, ratings: all.length };
}

type DemoMemory = DemoState["memories"][number];
/** made it, or accepted the tag */
const inMemory = (m: DemoMemory) => m.createdBy === ME || m.accepted.includes(ME);
/** same as can_view_memory(): the people in it, the creator's network, the networks of everyone who accepted */
const canView = (m: DemoMemory) =>
  inMemory(m) || connected(m.createdBy, ME) || m.accepted.some((u) => connected(u, ME));

// same bands as mutual_band() in supabase/app.sql
function band(n: number) {
  if (n < 1) return null;
  if (n >= 40) return "40+";
  if (n >= 20) return "20+";
  if (n >= 10) return "10+";
  if (n >= 5) return "5+";
  return "a few";
}

const nameOf = (id: string) => (id === ME ? state().me.firstName ?? "you" : state().people[id]);

// demo-only: "i'm interested" and your starboard order, kept in memory like the rest
const demoInterests = new Set<string>();
const demoRanks = new Map<string, string[]>();

export async function demoStore(): Promise<Store> {
  const s = state();
  return {
    demo: true,
    async me() {
      return { id: ME, email: "you@example.com", firstName: s.me.firstName, inviteCode: s.me.inviteCode, photoUrl: s.me.photoUrl, bio: s.me.bio, neighborhood: s.me.neighborhood, appearInPicks: s.me.appearInPicks, since: s.me.since };
    },
    async createProfile(firstName) { s.me.firstName = firstName; },
    async updateName(firstName) { s.me.firstName = firstName; },
    async plans() {
      return s.plans.filter(visible).map(view).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    },
    async plan(id) {
      const p = s.plans.find((x) => x.id === id);
      return p && visible(p) ? view(p) : null;
    },
    async people(id) {
      const p = find(id);
      const inPlan = p.hostId === ME || p.rsvps.includes(ME);
      if (!inPlan || !checkinsOf(p).includes(ME) || p.rsvps.length + p.bringing < (p.minPeople ?? 3) - 1) return [];
      return [p.hostId, ...p.rsvps]
        .map((uid) => ({
          id: uid, firstName: nameOf(uid), isHost: uid === p.hostId, isMe: uid === ME, arrived: checkinsOf(p).includes(uid),
          photoUrl: uid === ME ? s.me.photoUrl : null,
        }))
        .sort((a, b) => Number(b.isHost) - Number(a.isHost) || a.firstName.localeCompare(b.firstName));
    },
    async groupMutuals(id) {
      const p = find(id);
      const inPlan = p.hostId === ME || p.rsvps.includes(ME);
      if (!inPlan || !checkinsOf(p).includes(ME) || p.rsvps.length + p.bringing < (p.minPeople ?? 3) - 1) return 0;
      // demo stand-in for "different friends in common with the group": overlaps shrink the sum
      const counts = [p.hostId, ...p.rsvps].filter((u) => u !== ME).map((u) => s.mutualsWithMe[u] ?? 0);
      return Math.max(Math.max(0, ...counts), Math.round(counts.reduce((a, b) => a + b, 0) * 0.6));
    },
    async memories() {
      return s.memories
        .filter((m) => canView(m) && !m.pending.includes(ME) && !s.blocked.includes(m.createdBy))
        .map((m) => memView(m, null))
        .sort((a, b) => b.happenedOn.localeCompare(a.happenedOn));
    },
    async memoryInvites() {
      return s.memories
        .filter((m) => m.pending.includes(ME))
        .map((m) => ({ id: m.id, kind: m.kind, place: m.place, happenedOn: m.happenedOn, fromName: nameOf(m.createdBy) }));
    },
    async memory(id) {
      const m = s.memories.find((x) => x.id === id);
      if (!m) return null;
      if (m.pending.includes(ME)) return { ...memView(m, nameOf(m.createdBy)), withNames: [], note: null, inIt: false };
      return canView(m) ? memView(m, null) : null;
    },
    async addMemory(input) {
      if (input.happenedOn > new Date().toISOString().slice(0, 10)) throw new Error("a memory is something that already happened");
      const id = `m-${Math.random().toString(36).slice(2, 8)}`;
      const tagged = input.tagged.filter((t) => s.connections.includes(t));
      s.memories.push({ ...input, tagged, id, createdBy: ME, accepted: [], pending: tagged, photos: [] });
      return id;
    },
    async answerMemory(id, accept) {
      const m = s.memories.find((x) => x.id === id);
      if (!m || !m.pending.includes(ME)) return;
      m.pending = m.pending.filter((u) => u !== ME);
      if (accept) m.accepted.push(ME);
    },
    async memoryPhotos(id) {
      const m = s.memories.find((x) => x.id === id);
      return m && canView(m) && !m.pending.includes(ME) ? m.photos : [];
    },
    async uploadMemoryPhoto(id, file) {
      const m = s.memories.find((x) => x.id === id);
      if (!m || !(m.createdBy === ME || m.accepted.includes(ME))) throw new Error("not found");
      const buf = Buffer.from(await file.arrayBuffer());
      m.photos.push({ id: `mp-${m.photos.length + 1}`, url: `data:${file.type};base64,${buf.toString("base64")}` });
    },
    async replaceMemoryPhoto(memoryId, photoId, file) {
      const m = s.memories.find((x) => x.id === memoryId);
      const ph = m?.photos.find((p) => p.id === photoId);
      if (!m || !ph || !inMemory(m)) throw new Error("not found");
      const buf = Buffer.from(await file.arrayBuffer());
      ph.url = `data:image/jpeg;base64,${buf.toString("base64")}`;
    },
    async popular(from, to, by): Promise<Popular[]> {
      const shown = s.memories.filter((m) => canView(m) && !m.pending.includes(ME) && m.happenedOn >= from && m.happenedOn <= to && !s.blocked.includes(m.createdBy));
      const groups = new Map<string, DemoMemory[]>();
      for (const m of shown) {
        const k = by === "kind" ? m.kind : placeKey(m.place);
        groups.set(k, [...(groups.get(k) ?? []), m]);
      }
      return [...groups].map(([key, ms]) => {
        const sum = summary(ms);
        return { key, label: by === "kind" ? key : ms[0].place.split(",")[0].trim(), kind: ms[0].kind, experiences: ms.length, average: sum.rating, ratings: sum.ratings };
      }).sort((a, b) => b.experiences - a.experiences || (b.average ?? 0) - (a.average ?? 0)).slice(0, 30);
    },
    async checkIn(planId) {
      const p = find(planId);
      if (!(p.hostId === ME || p.rsvps.includes(ME))) throw new Error("plan not found");
      const start = new Date(p.startsAt).getTime();
      if (Date.now() < start - 3600_000) throw new Error("check-in opens an hour before");
      if (Date.now() > start + 6 * 3600_000) throw new Error("this plan is over");
      p.checkins = Array.from(new Set([...checkinsOf(p), ME]));
      return p.checkins.length;
    },
    async updateProfile(p) {
      s.me.bio = p.bio || null;
      s.me.neighborhood = p.neighborhood || null;
      s.me.appearInPicks = p.appearInPicks;
    },
    async uploadAvatar(file) {
      const buf = Buffer.from(await file.arrayBuffer());
      s.me.photoUrl = `data:${file.type || "image/jpeg"};base64,${buf.toString("base64")}`;
    },
    async blocked() {
      return s.blocked.map((id) => ({ id, firstName: s.people[id] }));
    },
    async block(userId) {
      if (!s.people[userId]) throw new Error("not found");
      if (!s.blocked.includes(userId)) s.blocked.push(userId);
      s.connections = s.connections.filter((c) => c !== userId);
    },
    async unblock(userId) {
      s.blocked = s.blocked.filter((b) => b !== userId);
    },
    async deleteMe() {
      g.__orbiDemo = seed();
    },
    async lists() {
      return s.lists;
    },
    async createList(name) {
      const id = `l-${Math.random().toString(36).slice(2, 8)}`;
      s.lists.push({ id, name, places: [] });
      return id;
    },
    async deleteList(id) {
      s.lists = s.lists.filter((l) => l.id !== id);
    },
    async addPlaces(listId, places) {
      const l = s.lists.find((x) => x.id === listId);
      if (!l) throw new Error("not found");
      l.places = [
        ...places.map((p) => ({ id: `lp-${Math.random().toString(36).slice(2, 8)}`, listId, name: p.name, neighborhood: p.neighborhood ?? null, category: p.category, note: p.note ?? null, sourceUrl: p.sourceUrl ?? null })),
        ...l.places,
      ];
      return places.length;
    },
    async deletePlace(id) {
      for (const l of s.lists) l.places = l.places.filter((p) => p.id !== id);
    },
    async rateMemory(id, stars) {
      const m = s.memories.find((x) => x.id === id);
      if (!m || !inMemory(m)) throw new Error("only people who were there can rate it");
      if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new Error("pick 1 to 5 stars");
      m.ratings = { ...(m.ratings ?? {}), [ME]: stars };
    },
    async interests() {
      return [...demoInterests];
    },
    async toggleInterest(planId) {
      if (demoInterests.has(planId)) {
        demoInterests.delete(planId);
        return false;
      }
      demoInterests.add(planId);
      return true;
    },
    async interestCounts(ids) {
      // demo: a few others per plan, plus you
      return Object.fromEntries(ids.map((id) => [id, (id.length % 5) + 2 + (demoInterests.has(id) ? 1 : 0)]));
    },
    async rankOrder() {
      return [...demoRanks].flatMap(([kind, ids]) => ids.map((memoryId, position) => ({ memoryId, kind, position: position + 1 })));
    },
    async saveRankOrder(kind, memoryIds) {
      demoRanks.set(kind, memoryIds);
    },
    async experienceSummary(f): Promise<ExperienceSummary> {
      if (!f.place && !f.kind) return { average: null, ratings: null, experiences: 0 };
      const shown = s.memories.filter(
        (m) => canView(m) && !m.pending.includes(ME) && (!f.place || placeKey(m.place) === f.place) && (!f.kind || m.kind === f.kind),
      );
      const r = summary(shown);
      return { average: r.rating, ratings: r.ratings, experiences: shown.length };
    },
    async prefs() {
      return s.prefs;
    },
    async savePrefs(p) {
      s.prefs = p;
    },
    async orbitState(id) {
      return { picked: s.picks[`${id}:${ME}`] ?? [], connected: [...s.connections] };
    },
    async keepInOrbit(id, target) {
      const p = find(id);
      if (new Date(p.startsAt).getTime() > Date.now() || ![p.hostId, ...p.rsvps].includes(target)) throw new Error("plan not found");
      if (s.connections.includes(target)) return "connected";
      const key = `${id}:${ME}`;
      s.picks[key] = Array.from(new Set([...(s.picks[key] ?? []), target]));
      const theirs = Object.entries(s.picks).some(([k, v]) => k.endsWith(`:${target}`) && v.includes(ME));
      if (theirs) {
        s.connections.push(target);
        return "connected";
      }
      return "picked";
    },
    async dropPick(id, target) {
      const key = `${id}:${ME}`;
      s.picks[key] = (s.picks[key] ?? []).filter((u) => u !== target);
    },
    async signal(id) {
      const p = s.plans.find((x) => x.id === id);
      if (!p || !visible(p)) return null;
      const others = [p.hostId, ...p.rsvps].filter((u) => u !== ME);
      const avg = others.reduce((t, u) => t + (s.mutualsWithMe[u] ?? 0), 0) / Math.max(others.length, 1);
      return { others: others.length, band: others.length >= 4 ? band(avg) : null };
    },
    async createPlan(input) {
      if (new Date(input.startsAt).getTime() <= Date.now()) throw new Error("plan cannot start in the past");
      const id = `p-${Math.random().toString(36).slice(2, 8)}`;
      s.plans.push({ ...input, id, hostId: ME, rsvps: [], photos: [] });
      return id;
    },
    async teaser(slug) {
      const p = s.plans.find((x) => slugOf(x) === slug);
      return p ? teaserOf(p) : null;
    },
    async joinViaLink(slug) {
      const p = s.plans.find((x) => slugOf(x) === slug);
      if (!p) throw new Error("plan not found");
      if (p.hostId === ME) throw new Error("you are hosting this plan");
      if (new Date(p.startsAt).getTime() <= Date.now()) throw new Error("this plan has started");
      if (!s.connections.includes(p.hostId)) s.connections.push(p.hostId);
      if (p.rsvps.includes(ME)) return p.id;
      if (p.rsvps.length >= p.openSpots) throw new Error("this plan is full");
      p.rsvps.push(ME);
      return p.id;
    },
    async cancelPlan(id) {
      const p = find(id);
      if (p.hostId === ME && new Date(p.startsAt).getTime() > Date.now()) s.plans = s.plans.filter((x) => x.id !== id);
    },
    async join(id) {
      const p = find(id);
      if (p.hostId === ME) throw new Error("you are hosting this plan");
      if (new Date(p.startsAt).getTime() <= Date.now()) throw new Error("this plan has started");
      if (p.rsvps.includes(ME)) return;
      if (p.rsvps.length >= p.openSpots) throw new Error("this plan is full");
      p.rsvps.push(ME);
    },
    async leave(id) {
      const p = find(id);
      if (new Date(p.startsAt).getTime() > Date.now()) p.rsvps = p.rsvps.filter((u) => u !== ME);
    },
    async mutuals() {
      return s.connections.map((id) => ({ id, firstName: s.people[id] })).sort((a, b) => a.firstName.localeCompare(b.firstName));
    },
    async inviteName(code) {
      return code === s.me.inviteCode ? s.me.firstName : code === "lena-demo" ? "Lena" : null;
    },
    async acceptInvite(code) {
      if (code === s.me.inviteCode) return "self";
      if (code === "lena-demo") return "Lena";
      throw new Error("this invite link does not work");
    },
    async photos(id) {
      return find(id).photos;
    },
    async uploadPhoto(id, file) {
      const p = find(id);
      if (new Date(p.startsAt).getTime() > Date.now()) throw new Error("not started");
      const buf = Buffer.from(await file.arrayBuffer());
      p.photos.push({ id: `ph-${p.photos.length + 1}`, url: `data:${file.type};base64,${buf.toString("base64")}` });
    },
    async signOut() {
      g.__orbiDemo = seed();
    },
  };
}

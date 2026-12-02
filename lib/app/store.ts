import "server-only";
import type { PlaceCategory as SavedPlaceCategory } from "@/lib/app/types";
import { supabaseConfigured, supabaseServer } from "@/lib/supabase/server";
import { demoStore } from "@/lib/app/demo";
import type { ExperienceSummary, NewPlace, PlaceList, Me, Popular, ProfileEdit, PlanTeaser, MemoryInvite, MemoryView, NewMemory, NewPlan, OrbitState, Prefs, Person, Photo, PlanSignal, PlanStatus, PlanView } from "@/lib/app/types";

/** Everything the app reads and writes. Two implementations: Supabase, or demo data. */
export interface Store {
  demo: boolean;
  me(): Promise<Me | null>;
  createProfile(firstName: string): Promise<void>;
  updateName(firstName: string): Promise<void>;
  plans(): Promise<PlanView[]>;
  plan(id: string): Promise<PlanView | null>;
  people(id: string): Promise<Person[]>;
  signal(id: string): Promise<PlanSignal | null>;
  groupMutuals(id: string): Promise<number>;
  orbitState(id: string): Promise<OrbitState>;
  prefs(): Promise<Prefs | null>;
  memories(): Promise<MemoryView[]>;
  memoryInvites(): Promise<MemoryInvite[]>;
  memory(id: string): Promise<MemoryView | null>;
  addMemory(m: NewMemory): Promise<string>;
  answerMemory(id: string, accept: boolean): Promise<void>;
  memoryPhotos(id: string): Promise<Photo[]>;
  uploadMemoryPhoto(id: string, file: File): Promise<void>;
  /** swap a photo for a copy where you blurred yourself (people in the memory only) */
  replaceMemoryPhoto(memoryId: string, photoId: string, file: File): Promise<void>;
  /** rate an experience you were at, 1 to 5 (again to change it). anonymous. */
  rateMemory(id: string, stars: number): Promise<void>;
  /** plans you saved with "i'm interested" (not joined) */
  interests(): Promise<string[]>;
  /** save / unsave a plan. true when it's saved */
  toggleInterest(planId: string): Promise<boolean>;
  /** how many people are interested, per plan. a number, never who */
  interestCounts(ids: string[]): Promise<Record<string, number>>;
  /** your own starboard order (best first per kind), for experiences with the same score */
  rankOrder(): Promise<{ memoryId: string; kind: string; position: number }[]>;
  saveRankOrder(kind: string, memoryIds: string[]): Promise<void>;
  /** everything you can see at a place, or of one activity: one weighted score, hidden below 3 people */
  experienceSummary(f: { place?: string; kind?: string }): Promise<ExperienceSummary>;
  /** places (or activities) by how many experiences happened there between two days */
  popular(from: string, to: string, by: "place" | "kind"): Promise<Popular[]>;
  /** "i'm at the door". returns how many have arrived */
  checkIn(planId: string): Promise<number>;
  updateProfile(p: ProfileEdit): Promise<void>;
  uploadAvatar(file: File): Promise<void>;
  blocked(): Promise<{ id: string; firstName: string }[]>;
  block(userId: string): Promise<void>;
  unblock(userId: string): Promise<void>;
  /** leave orbi: deletes the account */
  deleteMe(): Promise<void>;
  lists(): Promise<PlaceList[]>;
  createList(name: string): Promise<string>;
  deleteList(id: string): Promise<void>;
  addPlaces(listId: string, places: NewPlace[]): Promise<number>;
  deletePlace(id: string): Promise<void>;
  savePrefs(p: Prefs): Promise<void>;
  keepInOrbit(id: string, target: string): Promise<"picked" | "connected">;
  dropPick(id: string, target: string): Promise<void>;
  createPlan(input: NewPlan): Promise<string>;
  /** the public link page; works signed out */
  teaser(slug: string): Promise<PlanTeaser | null>;
  /** "i'm in" from a link: connect with the host, then join. returns the plan id */
  joinViaLink(slug: string): Promise<string>;
  cancelPlan(id: string): Promise<void>;
  join(id: string): Promise<void>;
  leave(id: string): Promise<void>;
  mutuals(): Promise<{ id: string; firstName: string }[]>;
  inviteName(code: string): Promise<string | null>;
  acceptInvite(code: string): Promise<string>;
  photos(id: string): Promise<Photo[]>;
  uploadPhoto(id: string, file: File): Promise<void>;
  signOut(): Promise<void>;
}

export async function getStore(): Promise<Store> {
  return supabaseConfigured() ? supabaseStore() : demoStore();
}

/** Turns database errors into short, plain messages people can act on. */
export function friendly(err: unknown): string {
  const msg = err instanceof Error ? err.message : typeof err === "object" && err && "message" in err ? String((err as { message: unknown }).message) : "";
  if (/full/.test(msg)) return "this plan just filled up.";
  if (/started/.test(msg)) return "this plan has already started.";
  if (/hosting/.test(msg)) return "you're hosting this one.";
  if (/invite link/.test(msg)) return "this invite link doesn't work. ask for a new one.";
  if (/profile first/.test(msg)) return "add your first name first.";
  if (/not found/.test(msg)) return "this plan isn't available.";
  if (/already happened/.test(msg)) return "pick a day that already happened.";
  if (/who were there can rate/.test(msg)) return "only people who were there can rate it.";
  if (/opens an hour before/.test(msg)) return "check-in opens an hour before the plan.";
  if (/plan is over/.test(msg)) return "this plan is over.";
  if (/almost ready/.test(msg)) return msg;
  return "something went wrong. please try again.";
}

type MemRow = {
  id: string; kind: string; place: string; happened_on: string; note: string | null;
  is_mine: boolean; with_names: string[] | null; waiting: number; invited_by?: string | null; in_it?: boolean | null;
  place_key?: string | null; rating?: number | string | null; ratings?: number | null; my_rating?: number | null;
  occasion?: string | null; neighborhood?: string | null; with_ids?: string[] | null;
};
const toMemory = (r: MemRow): MemoryView => ({
  id: r.id, kind: r.kind, place: r.place, happenedOn: r.happened_on, note: r.note, isMine: r.is_mine,
  withNames: r.with_names ?? [], waiting: r.waiting ?? 0, invitedBy: r.invited_by ?? null, inIt: r.in_it ?? false,
  placeKey: r.place_key ?? r.place.split(",")[0].trim().toLowerCase().replace(/\s+/g, " "),
  rating: r.rating == null ? null : Number(r.rating), ratings: r.ratings ?? null, myRating: r.my_rating ?? null,
  occasion: r.occasion ?? null, neighborhood: r.neighborhood ?? null, withIds: r.with_ids ?? [],
});

type TeaserRow = {
  title: string | null; kind: string; topic: string | null; place: string; neighborhood: string | null; note: string | null; starts_at: string;
  lat: number | null; lng: number | null; thumbnail_url: string | null; source_author: string | null; price_level: number | null; cost_note: string | null;
  going: number; min_people: number; max_people: number; status: PlanStatus; host_mutuals: number | null; is_host: boolean; joined: boolean; connected: boolean;
};
const toTeaser = (r: TeaserRow): PlanTeaser => ({
  title: r.title, kind: r.kind, topic: r.topic, place: r.place, neighborhood: r.neighborhood, note: r.note, startsAt: r.starts_at,
  lat: r.lat, lng: r.lng, thumbnailUrl: r.thumbnail_url, sourceAuthor: r.source_author, priceLevel: r.price_level, costNote: r.cost_note,
  going: r.going, minPeople: r.min_people, maxPeople: r.max_people, status: r.status, hostMutuals: r.host_mutuals,
  isHost: r.is_host, joined: r.joined, connected: r.connected,
});

async function supabaseStore(): Promise<Store> {
  const sb = await supabaseServer();

  const avatarUrl = async (path: string | null) => {
    if (!path) return null;
    const { data } = await sb.storage.from("avatars").createSignedUrl(path, 60 * 60);
    return data?.signedUrl ?? null;
  };

  const uid = async () => {
    const { data } = await sb.auth.getUser();
    if (!data.user) throw new Error("not signed in");
    return data.user.id;
  };

  type Row = {
    id: string; kind: string; place: string; note: string | null; starts_at: string;
    open_spots: number; taken: number; bringing: number | null; topic: string | null; is_host: boolean; joined: boolean; status: PlanStatus;
    title: string | null; share_slug: string | null; source_url: string | null; source_author: string | null; thumbnail_url: string | null;
    lat: number | null; lng: number | null; neighborhood: string | null; price_level: number | null; cost_note: string | null;
    min_people: number | null; occasion: string | null; host_mutuals: number | null; arrived: number | null; me_checked_in: boolean | null;
  };
  const toView = (r: Row): PlanView => ({
    id: r.id, kind: r.kind, place: r.place, note: r.note, startsAt: r.starts_at, openSpots: r.open_spots,
    taken: r.taken, bringing: r.bringing ?? 0, topic: r.topic ?? null, isHost: r.is_host, joined: r.joined, status: r.status,
    title: r.title ?? null, shareSlug: r.share_slug ?? null, sourceUrl: r.source_url ?? null, sourceAuthor: r.source_author ?? null,
    thumbnailUrl: r.thumbnail_url ?? null, lat: r.lat ?? null, lng: r.lng ?? null, neighborhood: r.neighborhood ?? null,
    priceLevel: r.price_level ?? null, costNote: r.cost_note ?? null, minPeople: r.min_people ?? 3,
    occasion: r.occasion ?? null, hostMutuals: r.host_mutuals ?? null, arrived: r.arrived ?? 0, meCheckedIn: r.me_checked_in ?? false,
  });

  const store: Store = {
    demo: false,
    async me() {
      const { data } = await sb.auth.getUser();
      if (!data.user) return null;
      const { data: p } = await sb.from("profiles").select("first_name, invite_code, photo_path, bio, neighborhood, appear_in_picks, created_at").eq("id", data.user.id).maybeSingle();
      return {
        id: data.user.id, email: data.user.email ?? null, firstName: p?.first_name ?? null, inviteCode: p?.invite_code ?? null,
        photoUrl: await avatarUrl(p?.photo_path ?? null), bio: p?.bio ?? null, neighborhood: p?.neighborhood ?? null,
        appearInPicks: p?.appear_in_picks ?? true, since: p?.created_at ?? null,
      };
    },
    async createProfile(firstName) {
      const id = await uid();
      const { error } = await sb.from("profiles").upsert({ id, first_name: firstName });
      if (error) throw error;
    },
    async updateName(firstName) {
      const id = await uid();
      const { error } = await sb.from("profiles").update({ first_name: firstName }).eq("id", id);
      if (error) throw error;
    },
    async plans() {
      const { data, error } = await sb.rpc("my_plans");
      if (error) throw error;
      return (data as Row[]).map(toView);
    },
    async plan(id) {
      return (await store.plans()).find((p) => p.id === id) ?? null;
    },
    async people(id) {
      const { data, error } = await sb.rpc("plan_people", { p: id });
      if (error) throw error;
      const rows = data as { user_id: string; first_name: string; is_host: boolean; is_me: boolean; arrived: boolean; photo_path: string | null }[];
      return Promise.all(rows.map(async (r) => ({
        id: r.user_id, firstName: r.first_name, isHost: r.is_host, isMe: r.is_me, arrived: r.arrived, photoUrl: await avatarUrl(r.photo_path),
      })));
    },
    async groupMutuals(id) {
      const { data, error } = await sb.rpc("plan_group_mutuals", { p: id });
      return error ? 0 : ((data as number | null) ?? 0);
    },
    async memories() {
      const { data, error } = await sb.rpc("my_memories");
      if (error) throw error;
      return (data as MemRow[]).map(toMemory);
    },
    async memoryInvites() {
      const { data, error } = await sb.rpc("memory_invites");
      if (error) return [];
      return (data as { id: string; kind: string; place: string; happened_on: string; from_name: string }[]).map((r) => ({
        id: r.id, kind: r.kind, place: r.place, happenedOn: r.happened_on, fromName: r.from_name,
      }));
    },
    async memory(id) {
      const { data, error } = await sb.rpc("memory_detail", { m: id });
      if (error || !data?.length) return null;
      return toMemory((data as MemRow[])[0]);
    },
    async addMemory(m) {
      const { data, error } = await sb.rpc("add_memory", { k: m.kind, place: m.place, happened: m.happenedOn, note: m.note, tagged: m.tagged, occ: m.occasion ?? null, hood: m.neighborhood ?? null });
      if (error) throw error;
      return data as string;
    },
    async answerMemory(id, accept) {
      const { error } = await sb.rpc("answer_memory", { m: id, accept });
      if (error) throw error;
    },
    async memoryPhotos(id) {
      const { data, error } = await sb.from("memory_photos").select("id, path").eq("memory_id", id).order("created_at");
      if (error || !data?.length) return [];
      const { data: signed } = await sb.storage.from("memory-photos").createSignedUrls(data.map((d) => d.path), 60 * 60);
      return data.map((d, i) => ({ id: d.id, url: signed?.[i]?.signedUrl ?? "" })).filter((p) => p.url);
    },
    async uploadMemoryPhoto(id, file) {
      const ext = (file.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
      const path = `${id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from("memory-photos").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const { error: e2 } = await sb.from("memory_photos").insert({ memory_id: id, path });
      if (e2) throw e2;
    },
    async replaceMemoryPhoto(memoryId, photoId, file) {
      const path = `${memoryId}/${crypto.randomUUID()}.jpg`;
      const { error } = await sb.storage.from("memory-photos").upload(path, file, { contentType: "image/jpeg" });
      if (error) throw error;
      const { error: e2 } = await sb.rpc("replace_memory_photo", { photo: photoId, new_path: path });
      if (e2) throw e2;
    },
    async rateMemory(id, stars) {
      const { error } = await sb.rpc("rate_memory", { m: id, stars });
      if (error) throw error;
    },
    // interests and starboard order live in supabase/interests_and_ranks.sql. Until it runs,
    // reads come back empty (nothing breaks) and writes say so.
    async interests() {
      const { data, error } = await sb.rpc("my_interests");
      if (error) return [];
      return ((data ?? []) as { plan_id: string }[]).map((r) => r.plan_id);
    },
    async toggleInterest(planId) {
      const { data, error } = await sb.rpc("toggle_interest", { p: planId });
      if (error) throw new Error(/function|schema cache/i.test(error.message) ? "saving plans is almost ready. try again soon." : error.message);
      return Boolean(data);
    },
    async interestCounts(ids) {
      if (!ids.length) return {};
      const { data, error } = await sb.rpc("interest_counts", { ids });
      if (error) return {};
      return Object.fromEntries(((data ?? []) as { plan_id: string; n: number }[]).map((r) => [r.plan_id, r.n]));
    },
    async rankOrder() {
      const { data, error } = await sb.rpc("my_rank_order");
      if (error) return [];
      return ((data ?? []) as { memory_id: string; kind: string; position: number }[]).map((r) => ({ memoryId: r.memory_id, kind: r.kind, position: r.position }));
    },
    async saveRankOrder(kind, memoryIds) {
      const { error } = await sb.rpc("save_rank_order", { k: kind, ids: memoryIds });
      // the order is a nice-to-have on top of the score; don't fail the ranking over it
      if (error && !/function|schema cache/i.test(error.message)) throw error;
    },
    async experienceSummary(f) {
      const { data, error } = await sb.rpc("experience_summary", { at_place: f.place ?? null, of_kind: f.kind ?? null });
      const row = (data as { average: number | string | null; ratings: number | null; experiences: number }[] | null)?.[0];
      if (error || !row) return { average: null, ratings: null, experiences: 0 };
      return { average: row.average == null ? null : Number(row.average), ratings: row.ratings, experiences: row.experiences };
    },
    async popular(from, to, by) {
      const { data, error } = await sb.rpc("popular_experiences", { from_day: from, to_day: to, by_what: by });
      if (error) return [];
      return (data as { key: string; label: string; kind: string; experiences: number; average: number | string | null; ratings: number | null }[]).map((r) => ({
        key: r.key, label: r.label, kind: r.kind, experiences: r.experiences, average: r.average == null ? null : Number(r.average), ratings: r.ratings,
      }));
    },
    async checkIn(planId) {
      const { data, error } = await sb.rpc("check_in", { p: planId });
      if (error) throw error;
      return data as number;
    },
    async updateProfile(p) {
      const id = await uid();
      const { error } = await sb.from("profiles").update({ bio: p.bio || null, neighborhood: p.neighborhood || null, appear_in_picks: p.appearInPicks }).eq("id", id);
      if (error) throw error;
    },
    async uploadAvatar(file) {
      const id = await uid();
      const path = `${id}/${crypto.randomUUID()}.jpg`;
      const { error } = await sb.storage.from("avatars").upload(path, file, { contentType: file.type || "image/jpeg" });
      if (error) throw error;
      const { error: e2 } = await sb.from("profiles").update({ photo_path: path }).eq("id", id);
      if (e2) throw e2;
    },
    async blocked() {
      const { data } = await sb.rpc("my_blocks");
      return ((data as { user_id: string; first_name: string }[] | null) ?? []).map((r) => ({ id: r.user_id, firstName: r.first_name }));
    },
    async block(userId) {
      const { error } = await sb.rpc("block_person", { target: userId });
      if (error) throw error;
    },
    async unblock(userId) {
      const { error } = await sb.rpc("unblock_person", { target: userId });
      if (error) throw error;
    },
    async lists() {
      const { data: ls } = await sb.from("lists").select("id, name, created_at").order("created_at");
      if (!ls?.length) return [];
      const { data: ps } = await sb.from("list_places").select("id, list_id, name, neighborhood, category, note, source_url, created_at").in("list_id", ls.map((l) => l.id)).order("created_at", { ascending: false });
      return ls.map((l) => ({
        id: l.id as string, name: l.name as string,
        places: (ps ?? []).filter((p) => p.list_id === l.id).map((p) => ({
          id: p.id as string, listId: p.list_id as string, name: p.name as string, neighborhood: (p.neighborhood as string | null) ?? null,
          category: p.category as SavedPlaceCategory, note: (p.note as string | null) ?? null, sourceUrl: (p.source_url as string | null) ?? null,
        })),
      }));
    },
    async createList(name) {
      const { data, error } = await sb.from("lists").insert({ name }).select("id").single();
      if (error) throw error;
      return data.id as string;
    },
    async deleteList(id) {
      const { error } = await sb.from("lists").delete().eq("id", id);
      if (error) throw error;
    },
    async addPlaces(listId, places) {
      if (!places.length) return 0;
      const { error } = await sb.from("list_places").insert(places.map((p) => ({
        list_id: listId, name: p.name, neighborhood: p.neighborhood || null, category: p.category, note: p.note || null, source_url: p.sourceUrl || null,
      })));
      if (error) throw error;
      return places.length;
    },
    async deletePlace(id) {
      const { error } = await sb.from("list_places").delete().eq("id", id);
      if (error) throw error;
    },
    async deleteMe() {
      const { error } = await sb.rpc("delete_me");
      if (error) throw error;
      await sb.auth.signOut();
    },
    async prefs() {
      const { data } = await sb.from("preferences").select("kinds, times, areas, topics, group_size").maybeSingle();
      if (!data) return null;
      return { kinds: data.kinds ?? [], times: data.times ?? [], areas: data.areas ?? [], topics: data.topics ?? [], groupSize: data.group_size ?? null };
    },
    async savePrefs(p) {
      const id = await uid();
      const { error } = await sb.from("preferences").upsert({
        user_id: id, kinds: p.kinds, times: p.times, areas: p.areas, topics: p.topics, group_size: p.groupSize, updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    async orbitState(id) {
      const me = await uid();
      const [{ data: picks }, { data: conns }] = await Promise.all([
        sb.from("orbit_picks").select("picked").eq("plan_id", id),
        sb.from("connections").select("user_a, user_b"),
      ]);
      return {
        picked: (picks ?? []).map((r) => r.picked as string),
        connected: (conns ?? []).map((r) => (r.user_a === me ? r.user_b : r.user_a) as string),
      };
    },
    async keepInOrbit(id, target) {
      const { data, error } = await sb.rpc("keep_in_orbit", { p: id, target });
      if (error) throw error;
      return data as "picked" | "connected";
    },
    async dropPick(id, target) {
      const { error } = await sb.rpc("drop_orbit_pick", { p: id, target });
      if (error) throw error;
    },
    async signal(id) {
      const { data, error } = await sb.rpc("plan_signal", { p: id });
      if (error || !data?.length) return null;
      const row = (data as { others: number; band: string | null }[])[0];
      return { others: row.others, band: row.band };
    },
    async createPlan(input) {
      const { data, error } = await sb
        .from("plans")
        .insert({
          kind: input.kind, place: input.place, note: input.note || null, starts_at: input.startsAt, open_spots: input.openSpots, bringing: input.bringing,
          topic: input.kind === "networking" ? input.topic ?? null : null,
          title: input.title || null, source_url: input.sourceUrl || null, source_author: input.sourceAuthor || null, thumbnail_url: input.thumbnailUrl || null,
          lat: input.lat ?? null, lng: input.lng ?? null, neighborhood: input.neighborhood || null, price_level: input.priceLevel ?? null,
          cost_note: input.costNote || null, min_people: input.minPeople ?? 3, occasion: input.occasion || null,
        })
        .select("id")
        .single();
      if (error) throw error;
      return data.id as string;
    },
    async teaser(slug) {
      const { data, error } = await sb.rpc("plan_teaser", { slug });
      if (error || !data?.length) return null;
      return toTeaser((data as TeaserRow[])[0]);
    },
    async joinViaLink(slug) {
      const { data, error } = await sb.rpc("join_via_link", { slug });
      if (error) throw error;
      return data as string;
    },
    async cancelPlan(id) {
      const { error } = await sb.from("plans").delete().eq("id", id);
      if (error) throw error;
    },
    async join(id) {
      const { error } = await sb.rpc("join_plan", { p: id });
      if (error) throw error;
    },
    async leave(id) {
      const { error } = await sb.rpc("leave_plan", { p: id });
      if (error) throw error;
    },
    async mutuals() {
      const me = await uid();
      const { data: rows, error } = await sb.from("connections").select("user_a, user_b");
      if (error) throw error;
      const ids = (rows ?? []).map((r) => (r.user_a === me ? r.user_b : r.user_a));
      if (!ids.length) return [];
      const { data: people, error: e2 } = await sb.from("profiles").select("id, first_name").in("id", ids).order("first_name");
      if (e2) throw e2;
      return (people ?? []).map((p) => ({ id: p.id, firstName: p.first_name }));
    },
    async inviteName(code) {
      const { data } = await sb.rpc("invite_name", { code });
      return (data as string | null) ?? null;
    },
    async acceptInvite(code) {
      const { data, error } = await sb.rpc("accept_invite", { code });
      if (error) throw error;
      return data as string;
    },
    async photos(id) {
      const { data, error } = await sb.from("plan_photos").select("id, path").eq("plan_id", id).order("created_at");
      if (error || !data?.length) return [];
      const { data: signed } = await sb.storage.from("plan-photos").createSignedUrls(data.map((d) => d.path), 60 * 60);
      return data
        .map((d, i) => ({ id: d.id, url: signed?.[i]?.signedUrl ?? "" }))
        .filter((p) => p.url);
    },
    async uploadPhoto(id, file) {
      const ext = (file.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
      const path = `${id}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from("plan-photos").upload(path, file, { contentType: file.type });
      if (error) throw error;
      const { error: e2 } = await sb.from("plan_photos").insert({ plan_id: id, path });
      if (e2) throw e2;
    },
    async signOut() {
      await sb.auth.signOut();
    },
  };
  return store;
}

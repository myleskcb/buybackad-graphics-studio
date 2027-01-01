// Shared by the review board and the maker. A browser without an account
// gets a separate board. Signed-in votes are patches, never full snapshots.
import { blank, readBoard, remember, storageKey } from "./director.js";
import { plan, pool } from "./pool.js";
import { cinema } from "./cinema.js";
import { seasonal } from "./seasonal.js";
export const editions = plan(blank());
// The maker still suggests only its own reusable Everyday layouts.
export const reviews = [
  ...cinema,
  ...editions,
  ...seasonal.map((r) => ({
    ...r,
    design: r.id,
    fit: 98,
    music: r.track,
    recipe: { subject: r.subject, stage_background: r.background },
    product: r.subject,
  })),
];
// Keep previous guest votes and pending account writes attached to the
// cuts that earned them, including after a sign-in or offline retry.
const previousCuts = cinema.filter(item => item.id !== item.design).map(item => ({ id: item.design }));
const syncable = [...reviews, ...previousCuts];
const known = [...pool, ...seasonal, ...cinema, ...previousCuts];
const api = "/everyday-ratings";
const stored = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};
function keep(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
const emptyVote = () => ({ grade: "", details: {}, note: "" });
export function preferences(change, status) {
  const account = window.pgfxAccount;
  const identity = () => (account && !account.demo ? account.token() || "" : "");
  const channel = typeof BroadcastChannel === "function" ? new BroadcastChannel(storageKey) : null;
  let session, delay, retry, carry;
  const active = (s) => session === s && s.token === identity();
  const pendingKey = (s, id) => storageKey + ".pending." + s.owner + "." + id;
  const send = (s, ms = 0) => {
    clearTimeout(delay);
    delay = setTimeout(() => flush(s), ms);
  };
  function failed(s, error) {
    if (!active(s)) return;
    const expired = [401, 409].includes(error.status);
    status(
      expired
        ? "Sign in again to sync."
        : s.pending.size
          ? "Unsynced changes · retrying"
          : "Couldn’t load ratings · retrying",
      expired ? "auth" : "retry",
    );
    clearTimeout(retry);
    if (!expired) retry = setTimeout(sync, 12000);
  }
  async function flush(s) {
    if (!active(s) || !s.owner || !s.pending.size || s.saving) return;
    s.saving = true;
    const entries = Array.from(s.pending).slice(0, 10);
    try {
      const result = await account.api(
        api,
        { version: 1, owner: s.owner, votes: Object.fromEntries(entries) },
        { keepalive: true },
      );
      if (!result.saved || result.owner !== s.owner) throw Error("Save failed");
      for (const [id, v] of entries) {
        if (s.pending.get(id) !== v) continue;
        s.pending.delete(id);
        const key = pendingKey(s, id);
        if (JSON.stringify(stored(key)) === JSON.stringify(v)) keep(key, null);
      }
      channel?.postMessage("changed");
      if (!active(s)) return;
      s.revision = "";
      if (s.pending.size) send(s);
      else {
        status("Saved to your account", "saved");
        if (s.reload) setTimeout(sync, 0);
      }
    } catch (e) {
      failed(s, e);
    } finally {
      s.saving = false;
    }
  }
  async function sync() {
    if (session?.token !== identity()) return reset();
    const s = session;
    if (!s.token) {
      if (s.localUnavailable) return;
      const value = stored(storageKey);
      if (value) {
        try {
          s.board = readBoard(value, known);
          change();
        } catch {}
      }
      return;
    }
    if (s.pending.size) {
      s.reload = true;
      return flush(s);
    }
    if (s.reading) {
      s.reload = true;
      return;
    }
    s.reading = true;
    s.reload = false;
    const initial = !s.owner;
    try {
      const data = await account.api(api, undefined, {
        headers: s.revision ? { "X-Board-Version": s.revision } : {},
      });
      if (!active(s) || s.pending.size || !data.owner) return;
      if (s.owner && s.owner !== data.owner) return reset();
      if (!data.unchanged) {
        const board = readBoard(data, known);
        // A vote may have been acknowledged while this GET was in flight.
        if (s.dirty) {
          s.reload = true;
          return;
        }
        s.shop = data.shop;
        s.owner = data.owner;
        s.revision = data.revision;
        board.recent = readBoard({ ...blank(), recent: stored(storageKey + ".recent." + s.owner) }, known).recent;
        s.board = board;
        s.ready = true;
        if (initial) {
          const draft = {};
          for (const item of syncable) {
            const saved = stored(pendingKey(s, item.id)) || carry?.votes[item.id];
            if (saved) draft[item.id] = saved;
          }
          if (carry) {
            carry = null;
            keep(storageKey, null);
          }
          if (Object.keys(draft).length) update(draft);
        }
        change();
      }
      if (!s.pending.size) status("Synced to your account", "saved");
    } catch (e) {
      failed(s, e);
    } finally {
      s.reading = s.dirty = false;
      if (active(s) && s.reload && !s.pending.size) setTimeout(sync, 0);
    }
  }
  function reset() {
    clearTimeout(retry);
    clearTimeout(delay);
    const token = identity();
    const s = (session = { token, ready: !token, board: blank(), pending: new Map() });
    if (token) {
      status("Loading your ratings…", "loading");
      sync();
    } else {
      carry = null;
      try {
        s.board = readBoard(stored(storageKey) || blank(), known);
      } catch {}
      status("Saved in this browser", "guest");
    }
    change();
  }
  function update(votes, wait = 0) {
    const s = session;
    if (!active(s) || !s.ready) return;
    const safe = readBoard({ ...blank(), votes }, syncable).votes;
    for (const [id, v] of Object.entries(safe)) {
      if (v.grade || v.note || Object.keys(v.details).length) s.board.votes[id] = v;
      else delete s.board.votes[id];
      if (s.owner) {
        s.pending.set(id, v);
        keep(pendingKey(s, id), v);
      }
    }
    if (s.owner) {
      if (s.reading) s.dirty = true;
      status("Saving…", "saving");
      send(s, wait);
    } else {
      s.localUnavailable = !keep(storageKey, s.board);
      status(s.localUnavailable ? "Storage unavailable · this tab only" : "Saved in this browser", "guest");
      channel?.postMessage("changed");
    }
    change();
  }
  account?.onChange(reset);
  window.addEventListener("storage", (e) => {
    if (e.key === "pgfx_token" || e.key === null) {
      carry = null;
      reset();
    }
  });
  if (channel)
    channel.onmessage = () => {
      if (!document.hidden) sync();
    };
  window.addEventListener("online", sync);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) sync();
  });
  document.addEventListener("visibilitychange", () => (document.hidden ? flush(session) : sync()));
  window.addEventListener("pagehide", () => flush(session));
  // Let both pages finish wiring controls before notifying them.
  session = { ready: false, board: blank(), pending: new Map() };
  queueMicrotask(reset);
  return {
    get board() {
      return session.board;
    },
    get shop() {
      return !!session.shop;
    },
    get ready() {
      return session.ready;
    },
    sync,
    signIn() {
      if (!session.token) carry = session.board;
      account?.openAuth({
        mode: "in",
        message: "Sign in to sync this board and personalize your video suggestions.",
      });
    },
    change(id, field, value) {
      const vote = { ...(session.board.votes[id] || emptyVote()) };
      if (field === "grade" || field === "note") vote[field] = value;
      else vote.details = { ...vote.details, [field]: value };
      update({ [id]: vote }, field === "note" ? 450 : 0);
    },
    update,
    used(item) {
      const s = session;
      if (!active(s) || !s.ready) return;
      remember(s.board, item);
      if (s.owner) keep(storageKey + ".recent." + s.owner, s.board.recent);
      else keep(storageKey, s.board);
    },
  };
}

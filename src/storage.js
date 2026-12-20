// Safe localStorage persistence for high scores and best level times.
const KEY = 'ls_best_v1';
const empty = () => ({ highScore: 0, times: {} });
export function loadBest() {
  try {
    if (typeof localStorage === 'undefined') return empty();
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    return {
      highScore: Number.isFinite(data?.highScore) ? data.highScore : 0,
      times: data?.times && typeof data.times === 'object' ? { ...data.times } : {},
    };
  } catch { return empty(); }
}
function saveBest(data) {
  try { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(data)); } catch {}
}
export function recordLevel(li, time) {
  const data = loadBest();
  const prev = data.times[li];
  const rounded = Math.round(time * 10) / 10;
  const isNew = typeof prev !== 'number' || rounded < prev;
  if (isNew) { data.times[li] = rounded; saveBest(data); }
  return { isNew, best: data.times[li], data };
}
export function recordRun(score) {
  const data = loadBest();
  const isNew = score > data.highScore;
  if (isNew) { data.highScore = score; saveBest(data); }
  return { isNew, highScore: data.highScore, data };
}

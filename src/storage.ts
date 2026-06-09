export type Stamp = {
  id: string;
  at: number;
};

export type DayState = {
  date: string;
  stamps: Stamp[];
};

const KEY = "dvl-pause-stamp";

export function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function loadDay(date = todayKey()): DayState {
  const raw = localStorage.getItem(KEY);
  const all: Record<string, DayState> = raw ? JSON.parse(raw) : {};
  return all[date] ?? { date, stamps: [] };
}

export function saveDay(state: DayState): void {
  const raw = localStorage.getItem(KEY);
  const all: Record<string, DayState> = raw ? JSON.parse(raw) : {};
  all[state.date] = state;
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function addStamp(state: DayState): DayState {
  const next = {
    ...state,
    stamps: [...state.stamps, { id: crypto.randomUUID(), at: Date.now() }],
  };
  saveDay(next);
  return next;
}

export function exportMarkdown(state: DayState, label: string): string {
  return [
    `# Pause Stamp — ${state.date}`,
    ``,
    `${label}: ${state.stamps.length}`,
    ``,
    ...state.stamps.map((s) => `- ${new Date(s.at).toLocaleTimeString()}`),
  ].join("\n");
}

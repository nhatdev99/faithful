// Hymn service – Phase 8 (stub implementation)
import { HymnSong, Setlist, SetlistItem } from "@/types/hymn";

const HYMNS_KEY = "faithful-hymns";
const SETLISTS_KEY = "faithful-setlists";

/** Get all hymns (placeholder – normally would fetch from JSON/API) */
export function getHymns(): HymnSong[] {
  // Mock data for now
  return [
    {
      id: "1",
      number: 1,
      title: "Tôn Vinh Chân Thần",
      lyrics: [
        "Tôn vinh Chân Thần, Đấng ban phước lành",
        "Tôn vinh Thánh Tử, Đấng thương xót chúng ta",
        "Tôn vinh Đức Thánh Linh, Đấng an ủi chúng ta"
      ],
      category: "primary",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z"
    },
    {
      id: "2",
      number: 2,
      title: "Thánh Thay, Thánh Thay, Thánh Thay",
      lyrics: [
        "Thánh thay, thánh thay, thánh thay",
        "Chúa Tể vạn quân",
        "Sáng danh Ngài đầy dẫy đất trời"
      ],
      category: "primary",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z"
    },
    {
      id: "3",
      number: 3,
      title: "Lạy Cha Chúng Con",
      lyrics: [
        "Lạy Cha chúng con ở trên trời",
        "Danh Cha được tôn thánh",
        "Nước Cha được đến"
      ],
      category: "primary",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z"
    }
  ];
}

/** Get hymn by number */
export function getHymnByNumber(number: number): HymnSong | null {
  const hymns = getHymns();
  return hymns.find((h) => h.number === number) ?? null;
}

/** Search hymns by title or lyrics */
export function searchHymns(query: string, limit = 20): HymnSong[] {
  const hymns = getHymns();
  const q = query.toLowerCase();
  return hymns
    .filter((h) => h.title.toLowerCase().includes(q) || h.lyrics.some((l) => l.toLowerCase().includes(q)))
    .slice(0, limit);
}

/** Get hymns by category */
export function getHymnsByCategory(category: "primary" | "other"): HymnSong[] {
  const hymns = getHymns();
  return hymns.filter((h) => h.category === category);
}

// ── Transpose ────────────────────────────────────────────────────────
const CHROMATIC_SCALE = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_SCALE = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

/** Transpose a chord by semitones (positive = up, negative = down) */
export function transposeChord(chord: string, semitones: number): string {
  const root = chord.replace(/[0-9]/g, "").replace(/m$/, "").replace(/maj$/, "").replace(/min$/, "");
  const suffix = chord.slice(root.length); // preserve suffix (7, maj, min, etc.)

  const useFlats = chord.includes("b") && !chord.includes("#");
  const scale = useFlats ? FLAT_SCALE : CHROMATIC_SCALE;

  let idx = scale.indexOf(root);
  if (idx === -1) return chord; // fallback

  idx = (idx + semitones + 12) % 12;
  return scale[idx] + suffix;
}

/** Transpose entire hymn to a new key */
export function transposeHymn(hymn: HymnSong, targetKey: string): HymnSong {
  if (!hymn.key) return hymn;

  const currentIdx = CHROMATIC_SCALE.indexOf(hymn.key);
  const targetIdx = CHROMATIC_SCALE.indexOf(targetKey);
  if (currentIdx === -1 || targetIdx === -1) return hymn;

  const semitones = targetIdx - currentIdx;
  const transposedChords = (hymn.chords || []).map((c) => ({
    ...c,
    chord: transposeChord(c.chord, semitones),
  }));

  return {
    ...hymn,
    key: targetKey,
    chords: transposedChords,
  };
}

// ── Setlist ──────────────────────────────────────────────────────────
/** Get all setlists for a user */
export function getSetlists(userId: string): Setlist[] {
  const raw = localStorage.getItem(SETLISTS_KEY);
  if (!raw) return [];
  try {
    const all: Setlist[] = JSON.parse(raw);
    return all.filter((s) => s.userId === userId);
  } catch {
    return [];
  }
}

/** Create a new setlist */
export function createSetlist(setlist: Setlist): void {
  const setlists = getAllSetlists();
  setlists.push(setlist);
  saveAllSetlists(setlists);
}

/** Add hymn to setlist */
export function addToSetlist(setlistId: string, userId: string, item: SetlistItem): void {
  const setlists = getAllSetlists().map((s) => {
    if (s.id === setlistId && s.userId === userId) {
      return { ...s, items: [...s.items, item] };
    }
    return s;
  });
  saveAllSetlists(setlists);
}

/** Remove hymn from setlist */
export function removeFromSetlist(setlistId: string, userId: string, hymnId: string): void {
  const setlists = getAllSetlists().map((s) => {
    if (s.id === setlistId && s.userId === userId) {
      return { ...s, items: s.items.filter((i) => i.hymnId !== hymnId) };
    }
    return s;
  });
  saveAllSetlists(setlists);
}

/** Delete a setlist */
export function deleteSetlist(setlistId: string, userId: string): void {
  const setlists = getAllSetlists().filter((s) => !(s.id === setlistId && s.userId === userId));
  saveAllSetlists(setlists);
}

/** Internal helpers */
function getAllSetlists(): Setlist[] {
  const raw = localStorage.getItem(SETLISTS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Setlist[];
  } catch {
    return [];
  }
}

function saveAllSetlists(setlists: Setlist[]): void {
  localStorage.setItem(SETLISTS_KEY, JSON.stringify(setlists));
}
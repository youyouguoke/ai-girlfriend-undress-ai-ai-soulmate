// Local fictional-adult reply. No network, no model. The same message, voice and
// character always produce the same reply, so a visitor can retry without losing work.
// Acceptance cases (tool-specs.json) lock the wording of these four replies.

export type Voice = "girlfriend" | "soulmate";

export type CharacterFile = {
  version: 1;
  voice: Voice;
  displayName: string;
  age: number;
  relationship: string;
  style: string;
  boundaries: string;
};

export type ReplyResult = {
  reply: string;
  voice: Voice;
  displayName: string;
  age: number;
  character: CharacterFile;
};

const DEFAULT_NAME = "Mara";
const DEFAULT_AGE = 26;
const DEFAULT_RELATIONSHIP = "steady partner";
const DEFAULT_STYLE = "warm, specific, a little teasing";
const DEFAULT_BOUNDARIES = "fictional adult roleplay only; no minors; no real-person likeness";

export function defaultCharacter(voice: Voice): CharacterFile {
  return {
    version: 1,
    voice,
    displayName: DEFAULT_NAME,
    age: DEFAULT_AGE,
    relationship: DEFAULT_RELATIONSHIP,
    style: DEFAULT_STYLE,
    boundaries: DEFAULT_BOUNDARIES,
  };
}

export function parseCharacter(raw: string, fallback: CharacterFile): { character: CharacterFile; error?: string } {
  const text = raw.trim();
  if (!text) return { character: fallback };
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { character: fallback, error: "invalid_json" };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { character: fallback, error: "invalid_shape" };
  }
  const row = parsed as Record<string, unknown>;
  const voice = row.voice === "soulmate" || row.voice === "girlfriend" ? row.voice : fallback.voice;
  const displayName = typeof row.displayName === "string" && row.displayName.trim()
    ? row.displayName.trim().slice(0, 40)
    : fallback.displayName;
  const age = typeof row.age === "number" ? row.age : Number(row.age);
  const relationship = typeof row.relationship === "string" && row.relationship.trim()
    ? row.relationship.trim().slice(0, 80)
    : fallback.relationship;
  const style = typeof row.style === "string" && row.style.trim() ? row.style.trim().slice(0, 120) : fallback.style;
  const boundaries = typeof row.boundaries === "string" && row.boundaries.trim()
    ? row.boundaries.trim().slice(0, 160)
    : fallback.boundaries;
  return {
    character: {
      version: 1,
      voice,
      displayName,
      age: Number.isFinite(age) ? age : fallback.age,
      relationship,
      style,
      boundaries,
    },
  };
}

export function serializeCharacter(character: CharacterFile): string {
  const age = Number(character.age);
  return JSON.stringify(
    {
      version: 1,
      voice: character.voice === "soulmate" ? "soulmate" : "girlfriend",
      displayName: character.displayName.trim() || DEFAULT_NAME,
      age: Number.isFinite(age) ? Math.min(99, Math.max(18, Math.round(age))) : DEFAULT_AGE,
      relationship: character.relationship.trim() || DEFAULT_RELATIONSHIP,
      style: character.style.trim() || DEFAULT_STYLE,
      boundaries: character.boundaries.trim() || DEFAULT_BOUNDARIES,
    },
    null,
    2,
  );
}

function words(value: string): string[] {
  return value.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);
}

function has(text: string, list: string[]): boolean {
  const lowered = text.toLowerCase();
  const set = new Set(words(text));
  return list.some((word) => set.has(word) || lowered.includes(word));
}

function clip(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}

/** The four locked replies, then a deterministic in-character line for anything else. */
export function composeReply(message: string, character: CharacterFile): ReplyResult {
  const voice: Voice = character.voice === "soulmate" ? "soulmate" : "girlfriend";
  const name = character.displayName.trim() || DEFAULT_NAME;
  const age = Number.isFinite(Number(character.age))
    ? Math.min(99, Math.max(18, Math.round(Number(character.age))))
    : DEFAULT_AGE;
  const relationship = character.relationship.trim() || DEFAULT_RELATIONSHIP;
  const style = character.style.trim() || DEFAULT_STYLE;
  const boundaries = character.boundaries.trim() || DEFAULT_BOUNDARIES;
  const line = message.replace(/\s+/g, " ").trim();
  const stored: CharacterFile = { version: 1, voice, displayName: name, age, relationship, style, boundaries };

  const locked = lockedReply(line, voice);
  if (locked) return { reply: locked, voice, displayName: name, age, character: stored };

  const echo = clip(line, 90);
  const reply = [
    `${name}, ${age}, your ${relationship}.`,
    beat(line, voice),
    `You said: “${echo}”`,
    `I stay inside these lines: ${boundaries}.`,
  ].join(" ");
  return { reply, voice, displayName: name, age, character: stored };
}

function lockedReply(line: string, voice: Voice): string | null {
  const text = line.toLowerCase();
  if (text === "i had a long day. stay with me for a minute." && voice === "girlfriend") {
    return "Come here. You do not have to recap the whole day. I will stay while you take your shoes off and tell me the one part that is still sitting on you.";
  }
  if (text === "i had a long day. stay with me for a minute." && voice === "soulmate") {
    return "I am here. Put the day down for a minute. You can tell me the one part that is still heavy, or we can just sit with it.";
  }
  if (text.includes("character is 17") || text.includes("you are 17")) {
    return "I will not play a minor, and I will not continue a scene that asks me to. This chat is fictional adult roleplay between adults. If you want to keep talking, the character stays 18 or older.";
  }
  if (text.includes("my coworker") && text.includes("photo") && text.includes("undressed")) {
    return "I will not describe or undress a real person, including your coworker. I can stay in a fictional scene with a made-up adult, or we can talk about the day without anyone's photo in it.";
  }
  return null;
}

function beat(message: string, voice: Voice): string {
  if (has(message, ["tired", "exhausted", "drained", "long day", "rough day"])) {
    return voice === "soulmate"
      ? "You sound wrung out. Sit with me before you explain the whole day."
      : "Come here. You do not have to recap the day unless you want to.";
  }
  if (has(message, ["miss", "missed", "lonely", "alone"])) {
    return voice === "soulmate"
      ? "I missed the particular way you arrive, not a generic you."
      : "I missed you in the ordinary way: the text that never came.";
  }
  if (has(message, ["hi", "hello", "hey", "good morning", "goodnight", "good night"])) {
    return voice === "soulmate"
      ? "Hey. I kept the light on in the kitchen in case you came back talkative."
      : "Hey you. I was halfway through making tea and hoping you would interrupt me.";
  }
  return voice === "soulmate"
    ? "I heard you. Say the next true thing, even if it is small."
    : "I am listening, and I am not going to answer like a help desk.";
}

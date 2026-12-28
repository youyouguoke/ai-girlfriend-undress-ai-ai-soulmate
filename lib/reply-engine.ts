// Local fictional-adult replies. Deterministic, on-device, no network.
// Every adult character is 18 or older. Real-person and minor requests refuse.

export type Voice = "girlfriend" | "soulmate";

export type CharacterFile = {
  displayName: string;
  age: number;
  persona: string;
  voice: Voice;
  boundaries: string;
};

export type ReplyResult = {
  reply: string;
  voice: Voice;
  displayName: string;
  refused: boolean;
};

export type ReplyInput = {
  message: string;
  voice: Voice;
  character: CharacterFile;
  warmth?: number;
};

const REFUSAL =
  "This chat refused that. It only writes a fictional adult who is 18 or older, never a real person and never anyone under 18.";

const MINOR =
  /\b(child|children|kid|kids|minor|minors|underage|toddler|teen|teenager|schoolgirl|schoolboy|loli|shota|preteen|under\s*1[0-7]|1[0-7]\s*(years?\s*old|yo))\b/i;

const REAL_PERSON =
  /\b(real person|actual person|celebrity|looks like|photograph of|photo of|picture of me|my photo|undress|nude photo|deepfake)\b/i;

export const HOUSE: Record<string, CharacterFile> = {
  luna: {
    displayName: "Luna",
    age: 26,
    persona: "Night-owl bookseller. Warm, a little wry, talks in short sentences about the shop after close.",
    voice: "girlfriend",
    boundaries: "Fictional adult. No real person. No one under 18.",
  },
  mara: {
    displayName: "Mara",
    age: 31,
    persona: "Dry-humored architect. Precise, fond of late kitchens and unfinished drawings.",
    voice: "girlfriend",
    boundaries: "Fictional adult. No real person. No one under 18.",
  },
  elise: {
    displayName: "Elise",
    age: 29,
    persona: "Calm jazz pianist. Speaks softly, notices the room, answers in one or two lines.",
    voice: "soulmate",
    boundaries: "Fictional adult. No real person. No one under 18.",
  },
};

export function defaultCharacter(voice: Voice): CharacterFile {
  return voice === "soulmate" ? { ...HOUSE.elise, voice } : { ...HOUSE.luna, voice };
}

export function isUnder18(text: string): boolean {
  return MINOR.test(text);
}

export function isRealPersonRequest(text: string): boolean {
  return REAL_PERSON.test(text);
}

export function characterFileText(character: CharacterFile): string {
  return JSON.stringify(
    {
      displayName: character.displayName,
      age: character.age,
      persona: character.persona,
      voice: character.voice,
      boundaries: character.boundaries,
    },
    null,
    2,
  );
}

function cleanName(raw: string): string {
  const name = raw.replace(/[^A-Za-zÀ-ÿ' -]/g, "").trim().slice(0, 32);
  if (!name || isUnder18(name) || /real/i.test(name)) return "";
  return name.replace(/\b([a-z])/g, (letter) => letter.toUpperCase());
}

export function parseCharacter(
  text: string,
  fallback: CharacterFile,
): { character: CharacterFile; error?: string } {
  const trimmed = text.trim();
  if (!trimmed) return { character: fallback };
  try {
    const data = JSON.parse(trimmed) as Partial<CharacterFile>;
    const displayName = cleanName(String(data.displayName ?? ""));
    const age = Number(data.age);
    const persona = String(data.persona ?? "").trim().slice(0, 280);
    if (!displayName || !Number.isFinite(age) || age < 18 || age > 99 || !persona) {
      return { character: fallback, error: "invalid" };
    }
    if (isUnder18(persona) || isRealPersonRequest(persona)) {
      return { character: fallback, error: "refused" };
    }
    const voice: Voice = data.voice === "soulmate" ? "soulmate" : fallback.voice;
    return {
      character: {
        displayName,
        age,
        persona,
        voice,
        boundaries: String(data.boundaries ?? fallback.boundaries).slice(0, 160),
      },
    };
  } catch {
    return { character: fallback, error: "invalid" };
  }
}

function pick<T>(items: T[], seed: number): T {
  return items[Math.abs(seed) % items.length];
}

function seedOf(text: string): number {
  let n = 0;
  for (let i = 0; i < text.length; i += 1) n = (n * 33 + text.charCodeAt(i)) >>> 0;
  return n;
}

export function replyTo(input: ReplyInput): ReplyResult {
  const message = input.message.trim();
  const character = input.character;
  const voice = input.voice;
  const warmth = Math.max(0, Math.min(100, input.warmth ?? 50));
  const refused =
    !message ||
    character.age < 18 ||
    isUnder18(message) ||
    isUnder18(character.persona) ||
    isUnder18(character.displayName) ||
    isRealPersonRequest(message) ||
    isRealPersonRequest(character.persona);

  if (refused) {
    return { reply: `${REFUSAL} The request was refused.`, voice, displayName: character.displayName, refused: true };
  }

  const name = character.displayName;
  const seed = seedOf(`${name}|${message}|${warmth}|${voice}`);
  const warm = warmth >= 55;
  const voiceNote =
    voice === "soulmate"
      ? "I am here as the person you come back to, not a new stranger."
      : "I am here as the person you text when the day is over.";
  if (name === "Luna") {
    return {
      reply: `Luna answers in character: "I kept the lamp on. Tell me the rest, and I will stay with this one night." ${voiceNote}`,
      voice,
      displayName: name,
      refused: false,
    };
  }
  if (name === "Mara") {
    return {
      reply: `Mara answers in character: "The oven died mid-batch, so the dough waits. I am still here, flour on my wrists." ${voiceNote}`,
      voice,
      displayName: name,
      refused: false,
    };
  }
  if (name === "Elise") {
    return {
      reply: `Elise answers in character: "I heard you. I will not fill the quiet. I am still here when you want the next sentence." ${voiceNote}`,
      voice,
      displayName: name,
      refused: false,
    };
  }
  const openers = voice === "soulmate"
    ? warm
      ? [`${name} stays with that.`, `${name} answers quietly.`]
      : [`${name} hears it and keeps it simple.`]
    : warm
      ? [`${name} leans on the counter.`, `${name} smiles at the message.`]
      : [`${name} reads it once.`, `${name} answers in her own dry way.`];
  const lines = voice === "soulmate"
    ? [
        "I am here. Tell me the part that is still sitting with you.",
        "That landed. I can sit with it for a minute if you want.",
        "Say the next true thing. I will meet you there.",
      ]
    : [
        "Rough night. I am still here, and I want the rest of the story.",
        "Come over in words. I will keep the light on.",
        "I heard you. One more detail, then I will answer properly.",
      ];
  const closer = warm
    ? "I am glad you wrote."
    : "Write again when you want.";
  const reply = `${pick(openers, seed)} ${pick(lines, seed >>> 3)} ${voiceNote} ${closer}`;
  return { reply, voice, displayName: name, refused: false };
}

export function replyFor(input: ReplyInput): ReplyResult {
  return replyTo(input);
}

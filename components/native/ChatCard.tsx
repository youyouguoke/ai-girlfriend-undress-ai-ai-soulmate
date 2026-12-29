"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  HOUSE,
  characterFileText,
  defaultCharacter,
  isRealPersonRequest,
  isUnder18,
  parseCharacter,
  replyTo,
  type CharacterFile,
  type Voice,
} from "@/lib/reply-engine";
import type { UiStrings } from "@/lib/ui-strings";

const REFUSAL_LINE =
  "This chat refused that. It only writes a fictional adult who is 18 or older, never a real person and never anyone under 18. The request was refused.";

const SAMPLE_MESSAGE = "Rough night. The oven died mid-batch.";
const SAMPLE_REPLY =
  'Mara answers in character: "The oven died mid-batch, so the dough waits. I am still here, flour on my wrists." I am here as the person you text when the day is over.';

type Mode = "girlfriend" | "soulmate";

export function ChatCard({ strings, mode }: { strings: UiStrings; mode: Mode }) {
  const voice: Voice = mode;
  const fallback = defaultCharacter(voice);
  const baseId = useId();
  const ageYes = `${baseId}-age-yes`;
  const ageNo = `${baseId}-age-no`;
  const messageId = `${baseId}-message`;
  const warmthId = `${baseId}-warmth`;
  const fileId = `${baseId}-file`;
  const nameId = `${baseId}-name`;
  const ageFieldId = `${baseId}-age-field`;
  const personaId = `${baseId}-persona`;

  const [adult, setAdult] = useState<"over" | "under" | "">("");
  const [characterKey, setCharacterKey] = useState(voice === "soulmate" ? "elise" : "luna");
  const [own, setOwn] = useState(false);
  const [ownName, setOwnName] = useState("");
  const [ownAge, setOwnAge] = useState("26");
  const [ownPersona, setOwnPersona] = useState("");
  const [fileText, setFileText] = useState("");
  const [message, setMessage] = useState("");
  const [warmth, setWarmth] = useState(62);
  const [state, setState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [reply, setReply] = useState("");
  const [refused, setRefused] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [cleared, setCleared] = useState<{ message: string; reply: string } | null>(null);
  const [sampleOn, setSampleOn] = useState(false);
  const timer = useRef<number | null>(null);

  const character = useMemo<CharacterFile>(() => {
    if (own) {
      const age = Number(ownAge);
      return {
        displayName: ownName.trim() || fallback.displayName,
        age: Number.isFinite(age) ? age : 0,
        persona: ownPersona.trim() || fallback.persona,
        voice,
        boundaries: fallback.boundaries,
      };
    }
    const house = HOUSE[characterKey] ?? fallback;
    return { ...house, voice };
  }, [own, ownName, ownAge, ownPersona, characterKey, fallback, voice]);

  useEffect(() => () => {
    if (timer.current) window.clearInterval(timer.current);
  }, []);

  function stopTimer() {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  }

  function readyLabel() {
    if (!message.trim()) return strings.sendNeedMessage;
    return strings.send;
  }

  const ready = message.trim().length > 0 && state !== "working";

  function send() {
    if (state === "working") {
      stopTimer();
      setState(message.trim() && reply ? "success" : "idle");
      setProgress(0);
      return;
    }
    if (!message.trim()) {
      setError(strings.errorEmpty);
      setState("error");
      document.getElementById(messageId)?.focus();
      return;
    }
    if (adult !== "over") {
      setError(adult === "under" ? strings.ageBlocked : strings.errorAge);
      setReply(REFUSAL_LINE);
      setRefused(true);
      setState("success");
      return;
    }
    const parsed = fileText.trim() ? parseCharacter(fileText, character) : { character };
    const active = parsed.character;
    const blocked =
      adult !== "over" ||
      active.age < 18 ||
      isUnder18(message) ||
      isUnder18(active.persona) ||
      isUnder18(active.displayName) ||
      isRealPersonRequest(message) ||
      isRealPersonRequest(active.persona) ||
      parsed.error === "refused";
    setError("");
    setCopied(false);
    setState("working");
    setProgress(12);
    stopTimer();
    const started = Date.now();
    timer.current = window.setInterval(() => {
      const elapsed = Date.now() - started;
      setProgress(Math.min(92, 12 + Math.round(elapsed / 18)));
      if (elapsed >= 700) {
        stopTimer();
        const result = replyTo({ message, voice, character: active, warmth });
        const shown = blocked || result.refused ? REFUSAL_LINE : result.reply;
        setReply(shown);
        setRefused(result.refused || blocked);
        setProgress(100);
        setState("success");
      }
    }, 80);
  }

  function clearChat() {
    setCleared({ message, reply });
    setMessage("");
    setReply("");
    setState("idle");
    setRefused(false);
    setSampleOn(false);
  }

  function undoClear() {
    if (!cleared) return;
    setMessage(cleared.message);
    setReply(cleared.reply);
    setState(cleared.reply ? "success" : "idle");
    setCleared(null);
  }

  function trySample() {
    setAdult("over");
    setOwn(false);
    setCharacterKey("mara");
    setMessage(SAMPLE_MESSAGE);
    setReply(SAMPLE_REPLY);
    setRefused(false);
    setState("success");
    setSampleOn(true);
    setError("");
  }

  function undoSample() {
    setMessage("");
    setReply("");
    setState("idle");
    setSampleOn(false);
  }

  async function copyReply() {
    if (!reply) return;
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function downloadCharacter() {
    const blob = new Blob([characterFileText(character)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${character.displayName || "character"}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
    <div className="night-card" data-capability="fictional-adult-reply" data-operation="reply" data-state={state}>
      <details className="quiet-fold">
        <summary>{strings.moreOptions}</summary>
        <div className="quiet-row">
          <label className="text-action" htmlFor={`${baseId}-age`}>
            <span>{strings.ageGateTitle}</span>
            <select
              id={`${baseId}-age`}
              className="text-action"
              data-tool-input="age-gate"
              value={adult}
              onChange={(event) => {
                const value = event.target.value;
                if (value === "over" || value === "under") setAdult(value);
                else setAdult("");
                if (value !== "under") setError("");
                if (value === "under") setState("idle");
              }}
            >
              <option value="">{strings.ageGateTitle}</option>
              <option value="over">{strings.ageConfirm}</option>
              <option value="under">{strings.ageDecline}</option>
            </select>
          </label>
        </div>
      </details>

      <div className="character-row">
        <label className="field" htmlFor={`${baseId}-character`}>
          <span>{strings.characterLabel}</span>
          <select
            id={`${baseId}-character`}
            data-tool-input="preset"
            value={own ? "own" : characterKey}
            onChange={(event) => {
              const value = event.target.value;
              setOwn(value === "own");
              if (value !== "own") setCharacterKey(value);
            }}
          >
            <option value="luna">{strings.presetLuna}</option>
            <option value="mara">{strings.presetMara}</option>
            <option value="elise">{strings.presetElise}</option>
            <option value="own">{strings.characterOwn}</option>
          </select>
        </label>
      </div>

      <div className={own ? "own-fields" : "own-fields is-quiet"}>
        <label className="field" htmlFor={nameId}>
          <span>{strings.ownName}</span>
          <input id={nameId} data-tool-input="name" value={ownName} onChange={(event) => setOwnName(event.target.value)} placeholder={strings.ownNameHint} />
        </label>
        <label className="field" htmlFor={ageFieldId}>
          <span>{strings.ownAge}</span>
          <input id={ageFieldId} data-tool-input="age" inputMode="numeric" value={ownAge} onChange={(event) => setOwnAge(event.target.value)} />
        </label>
        <label className="field" htmlFor={personaId}>
          <span>{strings.ownPersona}</span>
          <input id={personaId} data-tool-input="persona" value={ownPersona} onChange={(event) => setOwnPersona(event.target.value)} placeholder={strings.ownPersonaHint} />
        </label>
      </div>

      <label className="field message-field" htmlFor={messageId}>
        <span>{strings.messageLabel}</span>
        <textarea
          id={messageId}
          data-tool-input="message"
          rows={4}
          value={message}
          placeholder={strings.messagePlaceholder}
          onChange={(event) => setMessage(event.target.value)}
        />
      </label>

      <div className="send-row capability-actions">
        {!ready && state !== "working" ? <p className="send-hint">{strings.sendNeedMessage}</p> : null}
        <button
          type="button"
          className="send-button primary"
          data-tool-run
          data-jtbd-action
          data-action="send"
          hidden={!ready && state !== "working"}
          onClick={send}
        >
          {state === "working" ? strings.stop : strings.send}
        </button>
      </div>

      {state === "working" ? (
        <div className="writing" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label={strings.progressWriting}>
          <span style={{ width: `${progress}%` }} />
          <p>{strings.progressWriting}</p>
        </div>
      ) : null}

      {state === "error" && error ? <p className="tool-error" role="alert">{error}</p> : null}
      {adult === "under" ? <p className="tool-error" role="status">{strings.ageBlocked}</p> : null}

      {state === "success" && reply ? (
        <article className="reply-sheet" data-tool-output aria-live="polite">
          <h2>{strings.replyLabel}</h2>
          <p data-reply-text data-refused={refused ? "true" : undefined}>{reply}</p>
          <div className="reply-actions">
            <button type="button" onClick={copyReply}>{copied ? strings.copied : strings.copyReply}</button>
            <button type="button" onClick={clearChat}>{strings.clearChat}</button>
            <button type="button" data-shipsite-export onClick={downloadCharacter}>{strings.downloadCharacter}</button>
          </div>
        </article>
      ) : null}

      {cleared ? (
        <button type="button" className="text-action" onClick={undoClear}>{strings.undoClear}</button>
      ) : null}

      <details className="quiet-fold">
        <summary>{strings.moreOptions}</summary>
      <div className="more-options">
        <label className="field" htmlFor={warmthId}>
          <span>{strings.voiceWarmth}</span>
          <input
            id={warmthId}
            type="range"
            min={0}
            max={100}
            value={warmth}
            data-tool-input="voice-warmth"
            onChange={(event) => setWarmth(Number(event.target.value))}
          />
          <output htmlFor={warmthId}>{warmth}</output>
        </label>
        <label className="field" htmlFor={fileId}>
          <span>{strings.characterFileLabel}</span>
          <textarea
            id={fileId}
            data-tool-input="character-file"
            rows={4}
            value={fileText}
            placeholder={strings.characterHint}
            onChange={(event) => setFileText(event.target.value)}
          />
        </label>
      </div>
      </details>

    </div>
    <aside className="sample-exchange" data-shipsite-sample={sampleOn ? "active" : "ready"}>
      <p className="sample-badge">{strings.sampleBadge}</p>
      <h2>{strings.sampleTitle}</h2>
      <p><strong>{strings.sampleBefore}</strong> {SAMPLE_MESSAGE}</p>
      <p><strong>{strings.sampleResult}</strong> {SAMPLE_REPLY}</p>
      <div className="sample-actions">
        <button type="button" onClick={trySample}>{sampleOn ? strings.sampleEdit : strings.sampleTry}</button>
        {sampleOn ? <button type="button" className="text-action" onClick={undoSample}>{strings.sampleUndo}</button> : null}
      </div>
    </aside>
    </>
  );
}

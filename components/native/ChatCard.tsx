"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { track } from "@/lib/shipsite-events";
import {
  characterFileText,
  defaultCharacter,
  parseCharacter,
  replyTo,
  type CharacterFile,
  type Voice,
} from "@/lib/reply-engine";
import type { UiStrings } from "@/lib/ui-strings";

const PRESETS = ["house", "own"] as const;
type Preset = (typeof PRESETS)[number];

export function ChatCard({
  strings,
  mode,
}: {
  strings: UiStrings;
  mode: "girlfriend" | "soulmate";
}) {
  const messageId = useId();
  const warmthId = useId();
  const [age, setAge] = useState<"unset" | "yes" | "no">("unset");
  const [preset, setPreset] = useState<Preset>("house");
  const [ownFile, setOwnFile] = useState("");
  const [fileError, setFileError] = useState("");
  const [warmth, setWarmth] = useState(mode === "soulmate" ? 72 : 48);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [cleared, setCleared] = useState<{ message: string; reply: string } | null>(null);
  const [progress, setProgress] = useState(0);
  const timer = useRef<number | null>(null);
  const started = useRef(false);

  const voice: Voice = mode === "soulmate" ? "soulmate" : "girlfriend";
  const house = useMemo(() => defaultCharacter(voice), [voice]);
  const parsed = useMemo(
    () => (preset === "own" ? parseCharacter(ownFile, house) : { character: house }),
    [preset, ownFile, house],
  );
  const character: CharacterFile = parsed.character;
  const ready = age === "yes" && message.trim().length > 0 && state !== "working";

  useEffect(() => () => {
    if (timer.current !== null) window.clearInterval(timer.current);
  }, []);

  function stop() {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
  }

  function pointAtFirstGap() {
    const target = age !== "yes"
      ? document.querySelector<HTMLElement>("[data-tool-input='age-confirm']")
      : document.getElementById(messageId);
    target?.focus();
  }

  function send() {
    if (state === "working") return;
    if (age !== "yes" || !message.trim()) {
      setError(age !== "yes" ? strings.errorAge : strings.errorEmpty);
      setState("error");
      pointAtFirstGap();
      return;
    }
    const text = message;
    const warmthNow = warmth;
    const characterNow = character;
    stop();
    setError("");
    setCopied(false);
    setReply("");
    setProgress(8);
    setState("working");
    const retry = started.current;
    started.current = true;
    track("task_start", { capability: "fictional-adult-reply", retry });
    const begun = Date.now();
    timer.current = window.setInterval(() => {
      const elapsed = Date.now() - begun;
      setProgress(Math.min(92, 8 + Math.round((elapsed / 700) * 84)));
      if (elapsed < 720) return;
      stop();
      try {
        const result = replyTo({ message: text, voice, character: characterNow, warmth: warmthNow });
        setReply(result.reply);
        setProgress(100);
        setState("success");
        track("task_complete", { capability: "fictional-adult-reply", retry });
        const out = document.querySelector<HTMLElement>("[data-tool-output]");
        out?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } catch {
        setError(strings.errorGeneric);
        setState("error");
        track("task_error", { capability: "fictional-adult-reply", reason: "reply_failed", retry });
      }
    }, 80);
  }

  function clearChat() {
    setCleared({ message, reply });
    setMessage("");
    setReply("");
    setState("idle");
    setError("");
  }

  function undoClear() {
    if (!cleared) return;
    setMessage(cleared.message);
    setReply(cleared.reply);
    setState(cleared.reply ? "success" : "idle");
    setCleared(null);
  }

  const sendLabel = state === "working"
    ? strings.sending
    : age !== "yes"
      ? strings.sendNeedAge
      : !message.trim()
        ? strings.sendNeedMessage
        : strings.send;

  return (
    <div
      className="night-card"
      data-capability="fictional-adult-reply"
      data-operation="fictional-adult-reply"
      data-state={state}
      data-error={state === "error" ? (error ? "input" : "reply_failed") : undefined}
    >
      <div className="night-card-head">
        <span className="night-mark" aria-hidden="true" />
        <div>
          <p className="night-name">{character.displayName}</p>
          <p className="night-meta">{character.age} · {voice === "soulmate" ? strings.voiceSoulmate : strings.voiceGirlfriend}</p>
        </div>
      </div>

      <fieldset className="night-age" data-tool-input="age-confirm">
        <legend>{strings.ageGateTitle}</legend>
        <p>{strings.ageGateBody}</p>
        <div className="night-age-row">
          <button
            type="button"
            className="night-chip"
            aria-pressed={age === "yes"}
            onClick={() => { setAge("yes"); if (error === strings.errorAge) setError(""); }}
          >
            {strings.ageConfirm}
          </button>
          <button
            type="button"
            className="night-chip night-chip-quiet"
            aria-pressed={age === "no"}
            onClick={() => { setAge("no"); setError(strings.ageBlocked); setState("error"); }}
          >
            {strings.ageDecline}
          </button>
        </div>
        {age === "no" ? <p className="night-error" role="alert">{strings.ageBlocked}</p> : null}
      </fieldset>

      <label className="night-field">
        <span>{strings.characterLabel}</span>
        <select
          data-tool-input="character-select"
          value={preset}
          onChange={(event) => {
            const next = event.target.value === "own" ? "own" : "house";
            setPreset(next);
            if (next === "house") setFileError("");
          }}
        >
          <option value="house">{strings.characterHouse}</option>
          <option value="own">{strings.characterOwn}</option>
        </select>
      </label>

      {preset === "own" ? (
        <label className="night-field">
          <span>{strings.characterFileLabel}</span>
          <textarea
            value={ownFile}
            rows={4}
            spellCheck={false}
            placeholder={strings.characterHint}
            onChange={(event) => {
              const next = event.target.value;
              setOwnFile(next);
              const check = parseCharacter(next, house);
              setFileError(check.error ? strings.characterInvalid : "");
            }}
          />
          {fileError ? <p className="night-error" role="alert">{fileError}</p> : null}
        </label>
      ) : null}

      <label className="night-field" htmlFor={messageId}>
        <span>{strings.messageLabel}</span>
        <textarea
          id={messageId}
          data-tool-input="message"
          rows={4}
          value={message}
          placeholder={strings.messagePlaceholder}
          onChange={(event) => {
            setMessage(event.target.value);
            if (state === "error" && event.target.value.trim()) setError("");
          }}
        />
      </label>

      <details className="night-more">
        <summary>{strings.moreOptions}</summary>
        <label className="night-field" htmlFor={warmthId}>
          <span>{strings.voiceWarmth}</span>
          <input
            id={warmthId}
            data-tool-input="voice-warmth"
            type="range"
            min={0}
            max={100}
            value={warmth}
            onChange={(event) => setWarmth(Number(event.target.value))}
          />
          <output htmlFor={warmthId}>{warmth}</output>
        </label>
      </details>

      <div className="night-actions">
        <button
          type="button"
          className="ss-primary night-send"
          data-tool-action="send-message"
          aria-disabled={!ready}
          aria-busy={state === "working"}
          onClick={() => { if (!ready) pointAtFirstGap(); else send(); }}
        >
          {sendLabel}
        </button>
        {state === "working" ? (
          <button type="button" className="night-link" onClick={() => { stop(); setState("idle"); setProgress(0); }}>
            {strings.stop}
          </button>
        ) : null}
      </div>
      {error && age !== "no" ? <p className="night-error" role="alert">{error}</p> : null}

      {state === "working" ? (
        <div className="night-progress">
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label={strings.progressWriting}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
          <p>{strings.progressWriting}</p>
        </div>
      ) : null}

      {reply ? (
        <div className="night-reply" data-tool-output>
          <p className="night-reply-label">{strings.replyLabel}</p>
          <p className="night-reply-text">{reply}</p>
          <div className="night-reply-actions">
            <button
              type="button"
              className="night-link"
              onClick={() => {
                void navigator.clipboard?.writeText(reply).then(() => {
                  setCopied(true);
                  window.setTimeout(() => setCopied(false), 1600);
                });
              }}
            >
              {copied ? strings.copied : strings.copyReply}
            </button>
            <a
              className="night-link"
              href={`data:application/json;charset=utf-8,${encodeURIComponent(characterFileText(character))}`}
              download={`${character.displayName.toLowerCase().replace(/\\s+/g, "-")}.json`}
            >
              {strings.downloadCharacter}
            </a>
            <button type="button" className="night-link" onClick={clearChat}>{strings.clearChat}</button>
            {cleared ? (
              <button type="button" className="night-link" onClick={undoClear}>{strings.undoClear}</button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

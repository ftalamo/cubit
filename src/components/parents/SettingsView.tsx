"use client";

import { useState, useSyncExternalStore, type ChangeEvent } from "react";
import { CubiSprite } from "@/components/game/CubiSprite";
import { strings } from "@/content/strings.es-CL";
import { DEVICE_VOICE, speak } from "@/lib/audio/speak";
import {
  AVAILABLE_MODES,
  AVATARS,
  MAX_PROFILES,
  MODES,
  SESSION_OPTIONS,
  parseBackup,
  serializeBackup,
  type AvatarId,
  type Profile,
} from "@/lib/save/saveData";
import { useSaveStore } from "@/lib/store/saveStore";
import { Card } from "./ParentsShell";

const t = strings.parents.settings;

const btn = "rounded-lg border border-ink/20 px-3 py-2 font-semibold hover:bg-ink/5";
const btnDark = "rounded-lg bg-ink px-3 py-2 font-semibold text-white";
const btnDanger = "rounded-lg bg-red-700 px-3 py-2 font-semibold text-white";

function subscribeVoices(onChange: () => void) {
  const s = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  s?.addEventListener("voiceschanged", onChange);
  return () => s?.removeEventListener("voiceschanged", onChange);
}
let voiceCache: { key: string; list: SpeechSynthesisVoice[] } = { key: "", list: [] };
function spanishVoices(): SpeechSynthesisVoice[] {
  const all =
    typeof window !== "undefined" && "speechSynthesis" in window
      ? window.speechSynthesis.getVoices()
      : [];
  const list = all.filter((v) => v.lang.toLowerCase().startsWith("es"));
  const key = list.map((v) => v.voiceURI).join("|");
  if (key !== voiceCache.key) voiceCache = { key, list };
  return voiceCache.list;
}
const noVoices: SpeechSynthesisVoice[] = [];

/** Mode, session limit, voice and sound, profiles, reset and backup. */
export function SettingsView() {
  const settings = useSaveStore((s) => s.settings);
  const setSettings = useSaveStore((s) => s.setSettings);
  const locked = useSaveStore((s) => s.session.locked);
  const unlockSession = useSaveStore((s) => s.unlockSession);
  const voices = useSyncExternalStore(subscribeVoices, spanishVoices, () => noVoices);

  return (
    <>
      <Card title={t.mode} hint={t.modeHint}>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.mode}>
          {MODES.map((mode) => {
            const available = AVAILABLE_MODES.includes(mode);
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={settings.mode === mode}
                disabled={!available}
                onClick={() => setSettings({ mode })}
                className={`${settings.mode === mode ? btnDark : btn} disabled:opacity-40`}
              >
                {t.modes[mode]}
                {available ? "" : ` (${t.soon})`}
              </button>
            );
          })}
        </div>
      </Card>

      <Card title={t.session} hint={t.sessionHint}>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t.session}>
          {SESSION_OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={settings.sessionMinutes === m}
              data-testid={`session-${m}`}
              onClick={() => setSettings({ sessionMinutes: m })}
              className={settings.sessionMinutes === m ? btnDark : btn}
            >
              {m === 0 ? t.sessionOff : t.minutes(m)}
            </button>
          ))}
        </div>
        {locked ? (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-amber-50 p-3">
            <span>{t.sessionLocked}</span>
            <button
              type="button"
              data-testid="unlock-session"
              className={btnDark}
              onClick={() => unlockSession(Date.now())}
            >
              {t.unlockSession}
            </button>
          </div>
        ) : null}
      </Card>

      <Card title={t.voice} hint={t.voiceHint}>
        {voices.length === 0 ? <p className="mb-3 text-sm text-ink/60">{t.voiceNone}</p> : null}
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label={t.voice}
            value={settings.voice}
            onChange={(e) => setSettings({ voice: e.target.value })}
            className="rounded-lg border border-ink/20 bg-white px-3 py-2"
          >
            <option value="">{t.voiceAuto}</option>
            <option value={DEVICE_VOICE}>{t.voiceDevice}</option>
            {voices.map((v) => (
              <option key={v.voiceURI} value={v.voiceURI}>
                {v.name} ({v.lang})
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2">
            {t.rate}
            <input
              type="range"
              min={0.6}
              max={1.2}
              step={0.05}
              value={settings.speechRate}
              onChange={(e) => setSettings({ speechRate: Number(e.target.value) })}
            />
            <span className="w-10 tabular-nums">{settings.speechRate.toFixed(2)}</span>
          </label>
          <button type="button" className={btn} onClick={() => speak(t.testLine)}>
            {t.test}
          </button>
        </div>
        <div className="mt-4 flex flex-wrap gap-6">
          <Toggle label={t.sfx} checked={settings.sfx} onChange={(sfx) => setSettings({ sfx })} />
          <Toggle
            label={t.muted}
            checked={settings.muted}
            onChange={(muted) => setSettings({ muted })}
          />
        </div>
      </Card>

      <ProfilesCard />
      <BackupCard />
    </>
  );
}

function Toggle({
  label,
  checked,
  onChange,
  testId,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  testId?: string;
}) {
  return (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        className="size-5"
        checked={checked}
        data-testid={testId}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

function AvatarPicker({
  value,
  onChange,
  name,
}: {
  value: AvatarId;
  onChange: (a: AvatarId) => void;
  name: string;
}) {
  return (
    <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={`${t.avatar} ${name}`}>
      {AVATARS.map((a) => (
        <button
          key={a}
          type="button"
          role="radio"
          aria-checked={value === a}
          aria-label={strings.profiles.avatars[a]}
          onClick={() => onChange(a)}
          className={`rounded-lg border-2 p-1 ${value === a ? "border-ink" : "border-transparent"}`}
        >
          <CubiSprite avatar={a} size={32} />
        </button>
      ))}
    </div>
  );
}

type Confirming = { kind: "reset" | "remove"; id: string } | null;

function ProfilesCard() {
  const profiles = useSaveStore((s) => s.profiles);
  const activeId = useSaveStore((s) => s.activeProfileId);
  const { addProfile, updateProfile, removeProfile, resetProfile, selectProfile } =
    useSaveStore.getState();
  const [confirming, setConfirming] = useState<Confirming>(null);
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState<AvatarId>(
    AVATARS.find((a) => !profiles.some((p) => p.avatar === a)) ?? "turquesa",
  );

  return (
    <Card title={t.profiles} hint={t.profilesHint}>
      <ul className="space-y-4">
        {profiles.map((p, i) => (
          <ProfileRow
            key={p.id}
            profile={p}
            index={i}
            active={p.id === activeId}
            canRemove={profiles.length > 1}
            confirming={confirming?.id === p.id ? confirming.kind : null}
            onConfirm={(kind) => setConfirming(kind ? { kind, id: p.id } : null)}
            onSelect={() => selectProfile(p.id)}
            onUpdate={(patch) => updateProfile(p.id, patch)}
            onReset={() => {
              resetProfile(p.id);
              setConfirming(null);
            }}
            onRemove={() => {
              removeProfile(p.id);
              setConfirming(null);
            }}
          />
        ))}
      </ul>
      {profiles.length < MAX_PROFILES ? (
        <form
          className="mt-5 flex flex-wrap items-end gap-3 border-t border-ink/10 pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            addProfile(newName, newAvatar);
            setNewName("");
          }}
        >
          <label className="flex flex-col text-sm font-semibold">
            {t.name}
            <input
              data-testid="new-profile-name"
              value={newName}
              maxLength={20}
              onChange={(e) => setNewName(e.target.value)}
              className="mt-1 rounded-lg border border-ink/20 px-3 py-2 text-base font-normal"
            />
          </label>
          <AvatarPicker value={newAvatar} onChange={setNewAvatar} name={t.add} />
          <button type="submit" data-testid="add-profile" className={btnDark}>
            {t.add}
          </button>
        </form>
      ) : null}
    </Card>
  );
}

function ProfileRow({
  profile,
  index,
  active,
  canRemove,
  confirming,
  onConfirm,
  onSelect,
  onUpdate,
  onReset,
  onRemove,
}: {
  profile: Profile;
  index: number;
  active: boolean;
  canRemove: boolean;
  confirming: "reset" | "remove" | null;
  onConfirm: (kind: "reset" | "remove" | null) => void;
  onSelect: () => void;
  onUpdate: (patch: Partial<Omit<Profile, "id">>) => void;
  onReset: () => void;
  onRemove: () => void;
}) {
  const [name, setName] = useState(profile.name);
  return (
    <li className="rounded-xl border border-ink/10 p-3" data-testid={`settings-profile-${index}`}>
      <div className="flex flex-wrap items-center gap-3">
        <CubiSprite avatar={profile.avatar} size={40} />
        <input
          aria-label={t.name}
          value={name}
          maxLength={20}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => onUpdate({ name })}
          className="rounded-lg border border-ink/20 px-3 py-2"
        />
        {active ? (
          <span className="rounded-full bg-cmd-move/15 px-3 py-1 text-sm font-semibold">
            {t.active}
          </span>
        ) : (
          <button type="button" className={btn} onClick={onSelect}>
            {t.makeActive}
          </button>
        )}
      </div>
      <div className="mt-3">
        <AvatarPicker
          value={profile.avatar}
          onChange={(avatar) => onUpdate({ avatar })}
          name={profile.name}
        />
      </div>
      <div className="mt-3">
        <Toggle
          label={t.skipModule0}
          checked={profile.skipModule0}
          testId={`skip-m0-${index}`}
          onChange={(skipModule0) => onUpdate({ skipModule0 })}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {confirming ? (
          <>
            <span className="text-sm font-semibold text-red-800">
              {confirming === "reset"
                ? t.resetConfirm(profile.name)
                : t.removeConfirm(profile.name)}
            </span>
            <button
              type="button"
              className={btnDanger}
              data-testid={`confirm-${confirming}-${index}`}
              onClick={confirming === "reset" ? onReset : onRemove}
            >
              {t.yes}
            </button>
            <button type="button" className={btn} onClick={() => onConfirm(null)}>
              {t.no}
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className={btn}
              data-testid={`reset-${index}`}
              onClick={() => onConfirm("reset")}
            >
              {t.reset}
            </button>
            {canRemove ? (
              <button
                type="button"
                className={btn}
                data-testid={`remove-${index}`}
                onClick={() => onConfirm("remove")}
              >
                {t.remove}
              </button>
            ) : null}
          </>
        )}
      </div>
    </li>
  );
}

function BackupCard() {
  const importSave = useSaveStore((s) => s.importSave);
  const [pending, setPending] = useState<ReturnType<typeof parseBackup>>(undefined);
  const [message, setMessage] = useState("");

  const download = () => {
    const s = useSaveStore.getState();
    const text = serializeBackup(s);
    const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `cubocodigo-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const parsed = file.size < 2_000_000 ? parseBackup(await file.text()) : undefined;
    setPending(parsed);
    setMessage(parsed ? "" : t.importBad);
  };

  return (
    <Card title={t.backup} hint={t.backupHint}>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" data-testid="export" className={btnDark} onClick={download}>
          {t.export}
        </button>
        <label className={`${btn} cursor-pointer`}>
          {t.import}
          <input
            type="file"
            accept="application/json,.json"
            data-testid="import"
            className="sr-only"
            onChange={(e) => void onFile(e)}
          />
        </label>
      </div>
      {pending ? (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-amber-50 p-3">
          <span className="text-sm font-semibold">{t.importConfirm}</span>
          <button
            type="button"
            className={btnDanger}
            data-testid="confirm-import"
            onClick={() => {
              importSave(pending);
              setPending(undefined);
              setMessage(t.importOk);
            }}
          >
            {t.importYes}
          </button>
          <button type="button" className={btn} onClick={() => setPending(undefined)}>
            {t.no}
          </button>
        </div>
      ) : null}
      {message ? (
        <p role="status" data-testid="import-message" className="mt-3 text-sm font-semibold">
          {message}
        </p>
      ) : null}
    </Card>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import {
  clock,
  dateKey,
  localMinutes,
  makeAlarm,
  newProfile,
  personality,
  type Alarm,
  type Judgment,
  type Level,
  type LogEntry,
  type Profile,
} from "@/lib/model";
import { haptic, playTone, stopTone } from "@/lib/sound";

export type PageIndex = 0 | 1 | 2 | 3;
export type Tab = "today" | "missions" | "consequences" | "profile";
type Run = {
  alarm: Alarm;
  level: Level;
  time: string;
  deadline: number;
  reported: boolean;
  fined: boolean;
  phase: "ringing" | "snoozed" | "done";
  result?: Judgment;
};
const event = (type: LogEntry["type"], title: string, text: string): LogEntry => ({
  type,
  title,
  text: text.slice(0, 240),
  timestamp: Date.now(),
});
const append = (p: Profile, item: LogEntry) => [item, ...p.events].slice(0, 100);
const seconds = (deadline: number, now: number) => Math.max(0, Math.ceil((deadline - now) / 1000));

export function usePaksa(initial: Profile) {
  const [profile, setProfile] = useState(initial);
  const current = useRef(initial);
  const writes = useRef(Promise.resolve());
  const [draft, setDraft] = useState<Level>(initial.levelChosen ? initial.level : "psycho");
  const [previewEnd, setPreviewEnd] = useState(0);
  const [active, setActive] = useState<PageIndex>(0);
  const [focus, setFocus] = useState(false);
  const [tab, setTab] = useState<Tab>("today");
  const [sound, setSound] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [now, setNow] = useState(0);
  const [toast, setToast] = useState("");
  const [camera, setCamera] = useState({ id: 0, open: false });
  const [resetKey, setResetKey] = useState(0);
  const toastTimeout = useRef<number>(0);
  const fired = useRef(new Set<string>());

  const notify = useCallback((message: string) => {
    window.clearTimeout(toastTimeout.current);
    setToast(message);
    toastTimeout.current = window.setTimeout(() => setToast(""), 2600);
  }, []);

  // Serialize optimistic saves, including the very first response which sets the profile cookie.
  const update = useCallback(
    (change: (p: Profile) => Profile) => {
      const next = { ...change(current.current), day: dateKey(new Date()) };
      current.current = next;
      setProfile(next);
      writes.current = writes.current
        .then(async () => {
          const response = await fetch("/api/profile", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(next),
            keepalive: true,
          });
          if (!response.ok) throw new Error();
        })
        .catch(() => {
          notify("Belum tersimpan. Cek koneksi lalu coba lagi.");
        });
    },
    [notify],
  );

  useEffect(() => {
    const tick = () => {
      const date = new Date();
      setNow(date.valueOf());
      const p = current.current;
      const today = dateKey(date);
      if (p.day && p.day !== today && p.live) {
        fired.current.clear();
        update((s) => ({ ...s, alarms: s.alarms.map((a) => ({ ...a, done: false, snoozes: 0 })) }));
      }
      return date.valueOf();
    };
    const init = window.setTimeout(() => {
      setPreviewEnd(tick() + 135000);
    }, 0);
    const timer = window.setInterval(tick, 1000);
    return () => {
      clearTimeout(init);
      clearInterval(timer);
      clearTimeout(toastTimeout.current);
      stopTone();
    };
  }, [update]);

  const alarm =
    run?.alarm ??
    profile.alarms.find((a) => a.id === "lunch" && !a.done && a.enabled) ??
    profile.alarms.find((a) => !a.done && a.enabled) ??
    makeAlarm("preview", "12:30", "makan_siang");
  const level = run?.level ?? draft;
  const homeTime = profile.live && now ? clock(new Date(now)) : "12:28";
  const time = run
    ? profile.live && now
      ? homeTime
      : run.time
    : alarm.time === "12:30"
      ? "12:33"
      : alarm.time;
  const remaining = run ? seconds(run.deadline, now) : previewEnd && now ? seconds(previewEnd, now) : 135;
  const phase = run?.phase ?? "ringing";
  const allowed = Math.max(0, personality[level].snoozes - alarm.snoozes);
  const primary = profile.contacts[0].name;
  const report = `Halo ${primary}, ${profile.name} belum beresin misi ${alarm.title} jam ${alarm.time} setelah 3 menit. Tolong ingetin, ya! — Emak-AI`;

  const jump = useCallback((index: PageIndex) => {
    setActive(index);
    setFocus(true);
  }, []);
  function goHome(next: Tab = "today") {
    setTab(next);
    setActive(0);
  }
  function settings() {
    setDraft(profile.level);
    jump(1);
  }
  function preview(value: Level) {
    const started = Date.now();
    setNow(started);
    setDraft(value);
    haptic(value);
    setPreviewEnd(started + 135000);
  }
  function applyLevel() {
    update((p) => ({ ...p, level: draft, levelChosen: true }));
    haptic(draft);
    setActive(0);
    notify(`Mode ${personality[draft].title} aktif${run && phase !== "done" ? " untuk alarm berikutnya" : ""}`);
  }
  const launch = useCallback(
    (target: Alarm, mode?: Level) => {
      const t = Date.now();
      const which = mode ?? current.current.level;
      setNow(t);
      setRun({
        alarm: target,
        level: which,
        time: target.time,
        phase: "ringing",
        deadline: t + 180000,
        reported: false,
        fined: false,
      });
      setCamera((c) => ({ id: c.id + 1, open: false }));
      haptic(which);
      jump(2);
    },
    [jump],
  );

  // Only clock-following mode dispatches a scheduled alarm. The four original panels are a preview.
  useEffect(() => {
    if (!profile.live || !now || (run && run.phase !== "done")) return;
    const due = profile.alarms.find(
      (a) =>
        a.enabled && !a.done && a.time === homeTime && !fired.current.has(`${profile.day}-${a.id}-${a.time}`),
    );
    if (!due) return;
    const key = `${profile.day}-${due.id}-${due.time}`;
    const pending = window.setTimeout(() => {
      fired.current.add(key);
      launch(due);
    }, 0);
    return () => clearTimeout(pending);
  }, [profile, homeTime, now, run, launch]);

  const upcoming =
    profile.live && now
      ? profile.alarms
          .filter((a) => a.enabled && !a.done)
          .map((a) => ({
            alarm: a,
            seconds: (localMinutes(a.time) - localMinutes(homeTime)) * 60 - new Date(now).getSeconds(),
          }))
          .filter((item) => item.seconds > 0 && item.seconds <= 300)
          .sort((a, b) => a.seconds - b.seconds)[0]
      : null;

  const tone = level === "lembut" && alarm.tone === "Alarm Klasik" ? "Lonceng Lembut" : alarm.tone;
  const ringing = sound && phase === "ringing" && (Boolean(run) || (focus && active >= 2));
  useEffect(() => {
    if (!ringing) return;
    playTone(tone);
    const timer = window.setInterval(() => playTone(tone), 3300);
    return () => {
      clearInterval(timer);
      stopTone();
    };
  }, [ringing, tone]);
  function toggleSound() {
    if (sound) stopTone();
    else if (!playTone(tone)) {
      notify("Peramban ini tidak mendukung audio.");
      return;
    }
    setSound(!sound);
  }

  function ensureRun(): Run {
    return (
      run ?? {
        alarm,
        level,
        time,
        phase: "ringing",
        deadline: previewEnd || Date.now() + 135000,
        reported: false,
        fined: false,
      }
    );
  }
  function openCamera() {
    if (phase !== "ringing") return;
    setRun(ensureRun());
    setCamera((c) => ({ id: c.id + 1, open: true }));
    jump(3);
  }
  function snooze() {
    if (allowed <= 0 || phase !== "ringing") return;
    const nextAlarm = { ...alarm, snoozes: alarm.snoozes + 1 };
    const log = event(
      "snooze",
      alarm.title,
      level === "sarkas" ? "Ngaku malas. Dikasih waktu 5 menit." : "Istirahat sebentar, ditunda 5 menit.",
    );
    update((p) => ({
      ...p,
      alarms: p.alarms.map((a) => (a.id === alarm.id ? nextAlarm : a)),
      events: append(p, log),
    }));
    const started = Date.now();
    setNow(started);
    setRun({ ...ensureRun(), alarm: nextAlarm, phase: "snoozed", deadline: started + 300000 });
  }
  function admit() {
    if (run?.fined) return;
    update((p) => ({
      ...p,
      events: append(p, event("fine", alarm.title, "Denda simulasi Rp5.000. Misi tetap wajib!")),
    }));
    setRun({ ...ensureRun(), fined: true });
    notify("Denda fiktif dicatat. Gak ada uang yang ditarik.");
  }
  function skipTime() {
    const started = Date.now();
    setNow(started);
    setRun({ ...ensureRun(), deadline: started + 5000 });
  }

  useEffect(() => {
    if (remaining > 0 || !run || run.phase === "done") return;
    const timer = window.setTimeout(() => {
      if (run.phase === "snoozed") {
        const started = Date.now();
        setNow(started);
        setRun({ ...run, phase: "ringing", deadline: started + 180000 });
        setCamera((c) => ({ id: c.id + 1, open: false }));
        jump(2);
      } else if (run.level === "psycho" && !run.reported) {
        setRun({ ...run, reported: true });
        update((p) => ({ ...p, events: append(p, event("cepu", run.alarm.title, report)) }));
        notify("Mode Cepu aktif. Draf WhatsApp siap ditinjau.");
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [remaining, run, report, update, notify, jump]);

  function complete(result: Judgment) {
    if (!result.is_valid || result.alarm_action !== "STOP" || phase !== "ringing") return;
    stopTone();
    haptic("lembut");
    setRun({ ...ensureRun(), phase: "done", result });
    update((p) => ({
      ...p,
      alarms: p.alarms.map((a) => (a.id === alarm.id ? { ...a, done: true } : a)),
      events: append(p, event("done", alarm.title, result.roast_message)),
    }));
  }
  function restart() {
    stopTone();
    setSound(false);
    setDraft("psycho");
    setRun(null);
    const started = Date.now();
    setNow(started);
    setPreviewEnd(started + 135000);
    fired.current.clear();
    setCamera((c) => ({ id: c.id + 1, open: false }));
    update(() => newProfile());
    setResetKey((n) => n + 1);
    goHome();
    setFocus(false);
    notify("Demo kembali seperti semula.");
  }
  return {
    profile,
    update,
    now,
    homeTime,
    toast,
    notify,
    active,
    setActive,
    focus,
    setFocus,
    tab,
    setTab,
    goHome,
    settings,
    jump,
    draft,
    preview,
    applyLevel,
    run,
    alarm,
    time,
    remaining,
    level,
    phase,
    allowed,
    sound,
    toggleSound,
    upcoming,
    report,
    launch,
    camera,
    openCamera,
    snooze,
    admit,
    skipTime,
    complete,
    resetKey,
    restart,
  };
}
export type App = ReturnType<typeof usePaksa>;

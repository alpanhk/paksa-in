"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { Profile } from "@/lib/model";
import { usePaksa, type PageIndex } from "./use-paksa";
import { Logo } from "./ios";
import { Dashboard } from "./dashboard";
import { Levels } from "./levels";
import { AlarmScreen } from "./alarm";
import { CameraScreen } from "./camera";

const screens = ["Hari Ini", "Level Kegalakan", "Alarm Aktif", "Verifikasi AI"] as const;

function Device({ children }: { children: ReactNode }) {
  return (
    <div className="device">
      <div className="hardware">
        <i className="metal-key silent" />
        <i className="metal-key up" />
        <i className="metal-key down" />
        <i className="metal-key power" />
        <div className="titanium">
          <div className="bezel" />
        </div>
        <div className="display">{children}</div>
      </div>
    </div>
  );
}

export function Studio({ initial, vision }: { initial: Profile; vision: boolean }) {
  const app = usePaksa(initial);
  const { active, focus, jump, setFocus, setActive } = app;
  const [confirmReset, setConfirmReset] = useState(false);
  const start = useRef<[number, number] | null>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (confirmReset) cancel.current?.focus();
    function key(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        (event.target as HTMLElement)?.matches("input, select, textarea, [role=radio]")
      )
        return;
      if (event.key === "Escape") {
        if (confirmReset) setConfirmReset(false);
        else setFocus(false);
        return;
      }
      if (confirmReset) return;
      if (event.key === "ArrowRight") jump(((active + 1) % 4) as PageIndex);
      if (event.key === "ArrowLeft") jump(((active + 3) % 4) as PageIndex);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [active, jump, setFocus, confirmReset]);

  const views = [
    <Dashboard key={`home${app.resetKey}`} app={app} />,
    <Levels key="levels" app={app} />,
    <AlarmScreen key={`${app.resetKey}-${app.alarm.id}`} app={app} />,
    <CameraScreen key={`${app.camera.id}-${app.alarm.id}`} app={app} vision={vision} />,
  ];
  return (
    <main className={`studio ${focus ? "focused" : "overview"}`}>
      <header className="studio-bar">
        <h1>
          <Logo />
          Paksa-In
        </h1>
        <nav className="view-picker" aria-label="Tampilan prototipe">
          <button aria-pressed={!focus} onClick={() => setFocus(false)}>
            <LayoutGrid size={17} />
            Semua Layar
          </button>
          <button aria-pressed={focus} onClick={() => jump(active)}>
            <Smartphone size={17} />
            Fokus
          </button>
        </nav>
        <div className="studio-actions">
          <button
            className={`sound-control ${app.sound ? "audible" : ""}`}
            onClick={app.toggleSound}
            aria-pressed={app.sound}
            aria-label={app.sound ? "Matikan suara" : "Aktifkan suara"}
            title={app.sound ? "Matikan suara" : "Aktifkan suara"}
          >
            {app.sound ? <Volume2 size={19} /> : <VolumeX size={19} />}
          </button>
          <button
            className="reset-control"
            aria-label="Reset Demo"
            title="Reset Demo"
            onClick={() => setConfirmReset(true)}
          >
            <RotateCcw size={16.5} />
            <span>Reset Demo</span>
          </button>
        </div>
      </header>
      <div className="workspace">
        <div
          className="gallery"
          aria-label="Layar interaktif"
          onTouchStart={(e) => {
            const touch = e.touches[0];
            if (e.touches.length === 1 && !(e.target as HTMLElement).closest("input, select, [role=dialog]"))
              start.current = [touch.clientX, touch.clientY];
          }}
          onTouchEnd={(e) => {
            if (!start.current || (!focus && window.innerWidth > 740)) return;
            const [x, y] = start.current;
            start.current = null;
            const dx = e.changedTouches[0].clientX - x;
            if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y) * 1.6)
              jump(((active + (dx > 0 ? 3 : 1)) % 4) as PageIndex);
          }}
        >
          <button
            className="prev pager"
            aria-label="Layar sebelumnya"
            onClick={() => jump(((active + 3) % 4) as PageIndex)}
          >
            <ChevronLeft />
          </button>
          {screens.map((name, i) => (
            <section
              key={name}
              aria-label={name}
              className={`exhibit ${active === i ? "chosen" : ""}`}
              onPointerDownCapture={() => {
                if (active !== i) setActive(i as PageIndex);
              }}
            >
              <Device>{views[i]}</Device>
              <button
                className="screen-label"
                onClick={() => (focus ? setFocus(false) : jump(i as PageIndex))}
                title={focus ? "Semua layar" : `Fokus ke ${name}`}
              >
                <span className="screen-number">0{i + 1}</span>
                <span>{name}</span>
                <Maximize2 className="expand" size={14} />
              </button>
            </section>
          ))}
          <button
            className="next pager"
            aria-label="Layar berikutnya"
            onClick={() => jump(((active + 1) % 4) as PageIndex)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      {app.toast && (
        <div className="toast" role="status">
          {app.toast}
        </div>
      )}
      {confirmReset && (
        <div
          className="backdrop"
          onClick={(e) => {
            if (e.currentTarget === e.target) setConfirmReset(false);
          }}
        >
          <section className="reset-box" role="alertdialog" aria-modal aria-labelledby="reset-title">
            <Logo />
            <h2 id="reset-title">Ulangi demo?</h2>
            <p>Jadwal, pengaturan, kontak, dan riwayatmu akan kembali ke contoh awal.</p>
            <div>
              <button ref={cancel} onClick={() => setConfirmReset(false)}>
                Batal
              </button>
              <button
                onClick={() => {
                  setConfirmReset(false);
                  app.restart();
                }}
              >
                Reset Demo
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

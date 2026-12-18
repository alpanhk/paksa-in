import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import {
  AlarmClock,
  Camera,
  Check,
  ChevronLeft,
  Droplets,
  MapPin,
  Moon,
  Pill,
  ScanBarcode,
  Trees,
  Video,
  X,
} from "lucide-react";
import { activities, personality, type Kind, type Level, type Proof, type progress } from "@/lib/model";

export function theme(level: Level) {
  const colors = personality[level];
  return {
    "--accent": colors.color,
    "--ink": colors.ink,
    "--tint": colors.tint,
    "--link": level === "sarkas" ? "#087bfa" : colors.ink,
  } as CSSProperties;
}
export function Logo() {
  return <span className="app-icon" aria-hidden="true" />;
}
export function Emoji({ name, size, className = "" }: { name: string; size: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`emoji ${className}`}
      style={{ width: size, height: size, backgroundImage: `url('/images/${name}.png')` }}
    />
  );
}
export function StatusIcons() {
  return (
    <svg width="80" height="16" viewBox="0 0 80 16" fill="currentColor" aria-hidden="true">
      <rect y="9" width="3.7" height="6" rx="1" />
      <rect x="5.1" y="6.5" width="3.7" height="8.5" rx="1" />
      <rect x="10.2" y="4" width="3.7" height="11" rx="1" />
      <rect x="15.3" y="1" width="3.7" height="14" rx="1" />
      <path d="M25 5.2a13 13 0 0 1 18.5 0l-2.2 2.15a10.1 10.1 0 0 0-14.1 0L25 5.2Zm3.4 3.4a8.2 8.2 0 0 1 11.7 0l-2.2 2.2a5.1 5.1 0 0 0-7.3 0l-2.2-2.2Zm3.4 3.4a3.4 3.4 0 0 1 4.9 0l-2.45 2.6L31.8 12Z" />
      <rect
        fill="none"
        stroke="currentColor"
        strokeOpacity=".54"
        x="50.5"
        y="1.6"
        width="25.3"
        height="12.8"
        rx="3.8"
      />
      <rect x="52.2" y="3.2" width="21.9" height="9.6" rx="2.4" />
      <path d="M77.4 5.7q3 2.3 0 4.6" opacity=".6" />
    </svg>
  );
}
export function StatusBar({
  time = "12:28",
  light = false,
  island,
}: {
  time?: string;
  light?: boolean;
  island?: ReactNode;
}) {
  return (
    <div className={`os-status ${light ? "light" : ""}`}>
      <span className="status-time">{time.replace(":", ".")}</span>
      {island ?? (
        <span className="island" aria-hidden="true">
          <i />
        </span>
      )}
      <StatusIcons />
    </div>
  );
}
export function HomeLine({ light = false }: { light?: boolean }) {
  return <span aria-hidden="true" className={`home-line ${light ? "light" : ""}`} />;
}
export function AlarmGlyph({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 30 30" fill="currentColor" aria-hidden="true">
      <path
        d="M2 10C-1 6 5 0 9 2q2 .8.4 2.2l-5 5Q3 11 2 10M28 10C31 6 25 0 21 2q-2 .8-.4 2.2l5 5Q27 11 28 10M15 5.1a11 11 0 0 1 8.7 17.9l1.8 2.5a1.5 1.5 0 0 1-2.5 1.7l-1.6-2.1a11 11 0 0 1-12.8 0L7 27.2a1.5 1.5 0 0 1-2.5-1.7L6.3 23A11 11 0 0 1 15 5.1m0 3a1.2 1.2 0 0 0-1.2 1.2v7.1c0 .57.3.94.7 1.1l4.7 2.8a1.2 1.2 0 1 0 1.2-2l-4.2-2.6V9.3A1.2 1.2 0 0 0 15 8.1"
        fillRule="evenodd"
      />
    </svg>
  );
}
export function CameraGlyph({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 32" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M1 11Q1 7 5 7h3q1.1 0 1.7-1.4l.6-1.1q.7-1.5 2.5-1.5h8.4q1.8 0 2.5 1.5l.6 1.1Q25 7 26 7h3q4 0 4 4v14q0 4-4 4H5q-4 0-4-4V11Zm16-2a8.4 8.4 0 1 0 .01 16.81A8.4 8.4 0 0 0 17 9Zm11 1a1.5 1.5 0 1 0 0 3 1.5 1.5 0 1 0 0-3Zm-11 1.5a5.9 5.9 0 1 1 0 11.8 5.9 5.9 0 0 1 0-11.8Z"
      />
    </svg>
  );
}
export function KindIcon({ kind, size = 30 }: { kind: Kind; size?: number }) {
  const other = { obat: Pill, touch_grass: Trees, skincare: Droplets };
  if (kind === "obat" || kind === "touch_grass" || kind === "skincare") {
    const Icon = other[kind];
    return <Icon size={size} />;
  }
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="currentColor">
      {kind === "makan_siang" && (
        <path d="M5.3 1C4.5 1 4 1.7 4 2.5L3.4 11q-.4 3.7 3.8 5.2l-.4 12.1A2.3 2.3 0 0 0 9.1 31a2.3 2.3 0 0 0 2.3-2.7l-.3-12.1q4.1-1.5 3.8-5.2l-.6-8.5a1.3 1.3 0 0 0-2.6 0l.1 7.8c0 1-1.4 1-1.4 0l-.1-8a1.2 1.2 0 0 0-2.4 0l-.1 8c0 1-1.4 1-1.4 0l.1-7.8C6.5 1.7 6.1 1 5.3 1ZM26 1q-4 1.3-5.8 8.2L18.6 16q-.7 3.5 2.3 3.5h2.4l-.3 9.1q.1 2.4 2.3 2.4t2.3-2.4V2.7Q27.6.5 26 1" />
      )}
      {kind === "minum_air" && (
        <path
          fillRule="evenodd"
          d="M16 1c-1.3 0-10.9 12.9-10.9 19A10.9 10.9 0 0 0 27 20C27 13.9 17.3 1 16 1Zm-6.3 17a1.1 1.1 0 0 1 1 1.3q-.5 3.7 2.9 5.2a1.1 1.1 0 1 1-1 2c-3.5-1.5-4.8-4.5-4-7.7q.3-1 1.1-.8Z"
        />
      )}
      {kind === "tidur" && (
        <path d="M1 6q0-2 1.7-2t1.7 2v12.8h25A1.6 1.6 0 0 1 31 20.4V26q0 1.8-1.8 1.8T27.4 26v-2H4.5v2q0 1.8-1.8 1.8T1 26V6Zm5 7.7a3.4 3.4 0 1 0 6.8 0 3.4 3.4 0 0 0-6.8 0Zm8 3.5v-4.7q0-2.4 2.5-2.4H25c4 0 6 1.8 6 5v2.1H14Z" />
      )}
      {kind === "gerak" && (
        <>
          <circle cx="21" cy="4.5" r="3.7" />
          <path
            d="m8 14 3-5 6 1-3 8 6 4 1 7M4 26l6-2 4-6m4-8 5 6 5-1"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="3.8"
          />
        </>
      )}
    </svg>
  );
}
export function ActivityBubble({ kind }: { kind: Kind }) {
  return (
    <span
      className="activity-bubble"
      style={{ backgroundColor: activities[kind].tint, color: activities[kind].color }}
    >
      <KindIcon kind={kind} />
    </span>
  );
}
export function ProofIcon({ proof, size = 16 }: { proof: Proof; size?: number }) {
  const Icon =
    ({ selfie: Camera, photo: Camera, video: Video, barcode: ScanBarcode, gps: MapPin, sleep: Moon } as const)[
      proof
    ] ?? AlarmClock;
  return <Icon size={size} strokeWidth={2} aria-hidden />;
}
export function ActivityRings({ data, size = 108 }: { data: ReturnType<typeof progress>; size?: number }) {
  return (
    <svg
      className="rings"
      width={size}
      height={size}
      viewBox="0 0 112 112"
      aria-label={`Progres ${data.percent}%`}
    >
      {data.rings.map(({ color, done, total, kind }, i) => {
        const r = 49 - i * 15;
        const length = 2 * Math.PI * r;
        const portion = total ? done / total : 0;
        return (
          <g key={kind} fill="none" strokeWidth="12.8" stroke={color} transform="rotate(-90 56 56)">
            <circle cx="56" cy="56" r={r} opacity=".19" />
            {portion > 0 && (
              <circle
                cx="56"
                cy="56"
                r={r}
                strokeDasharray={`${length * portion} ${length}`}
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
export function Switch({
  checked,
  label,
  onChange,
  color,
}: {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
  color?: string;
}) {
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={checked && color ? { backgroundColor: color } : {}}
    >
      <i />
    </button>
  );
}
export function Mark({ active }: { active: boolean }) {
  return (
    <span className={`round-check ${active ? "selected" : ""}`} aria-hidden="true">
      {active && <Check size={17} strokeWidth={3.8} />}
    </span>
  );
}
export function Sheet({
  heading,
  onClose,
  children,
  back = false,
  tall = false,
  action,
}: {
  heading: string;
  onClose: () => void;
  children: ReactNode;
  back?: boolean;
  tall?: boolean;
  action?: ReactNode;
}) {
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div
      className="layer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal
        aria-label={heading}
        className={`sheet ${tall ? "tall" : ""}`}
        tabIndex={-1}
        ref={box}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            onClose();
          }
        }}
      >
        <div className="grabber" />
        <header className="sheet-header">
          <button className="dismiss" aria-label={back ? "Kembali" : "Tutup"} onClick={onClose}>
            {back ? <ChevronLeft size={23} /> : <X size={20} strokeWidth={2.5} />}
          </button>
          <strong>{heading}</strong>
          <div>{action}</div>
        </header>
        <div className="sheet-content">{children}</div>
      </section>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  ChevronRight,
  Coffee,
  ImagePlus,
  MapPin,
  RefreshCw,
  ScanBarcode,
  SwitchCamera,
  X,
  Zap,
  ZapOff,
} from "lucide-react";
import { personality, type Judgment, type Kind } from "@/lib/model";
import { captureFrame, charging, loadFrame, locate, pause, readBarcode, type Frame } from "@/lib/camera";
import { Emoji, HomeLine, StatusBar, theme } from "./ios";
import type { App } from "./use-paksa";

const samples: Record<Kind, string> = {
  makan_siang: "makan-siang",
  minum_air: "minum-air",
  gerak: "gerak",
  tidur: "tidur",
  obat: "obat",
  touch_grass: "keluar",
  skincare: "skincare",
};
const warnings: Record<Kind, string> = {
  makan_siang: "Kopi susu bukan makan siang!",
  minum_air: "Dekatkan air ke mulut, ya!",
  gerak: "Jempol scroll gak dihitung olahraga!",
  tidur: "Matikan lampu dan cas HP!",
  obat: "Tunjukkan kode kemasannya!",
  touch_grass: "Jangan cuma pindah ke sofa!",
  skincare: "Tunjukkan produk skincare-mu!",
};
const tips: Record<Kind, string> = {
  makan_siang: "Posisikan wajah dan makanan di dalam bingkai.",
  minum_air: "Tunjukkan kamu benar-benar minum air.",
  gerak: "Pastikan gerakanmu kelihatan.",
  tidur: "Arahkan kamera ke kamar dan pastikan HP dicas.",
  obat: "Pastikan kemasan obat terlihat jelas.",
  touch_grass: "Tunjukkan kalau kamu sudah di luar.",
  skincare: "Tunjukkan wajah dan produk skincare.",
};
const sampleUrl = (name: string) => `/images/${name}.jpg`;

type Stage =
  | "preview"
  | "ready"
  | "connecting"
  | "recording"
  | "checking"
  | "consent"
  | "result"
  | "error"
  | "code"
  | "battery";
type Sample = "contoh" | "kopi" | "gelap" | "lokal" | "kode-salah";
function Spinner() {
  return (
    <span className="spinner" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} style={{ rotate: `${30 * i}deg`, opacity: (i + 1) / 12 }} />
      ))}
    </span>
  );
}
function Analysis({ app, preview, onClick }: { app: App; preview: boolean; onClick: () => void }) {
  const food = app.alarm.kind === "makan_siang";
  const kind = app.alarm.kind;
  const title = food ? "Menganalisis gizi..." : "Memeriksa bukti...";
  const subtitle = food
    ? app.level === "lembut"
      ? "Sebentar, ya. Emak lagi cek makananmu."
      : "AI lagi mastiin ini beneran nasi, bukan cuma es kopi..."
    : "Emak-AI lagi ngecek misi kamu. Jangan kabur dulu, ya...";
  return (
    <button
      className={`camera-glass analysis ${preview ? "preview" : ""}`}
      onClick={onClick}
      aria-label={preview ? "Lihat hasil analisis contoh" : title}
      disabled={!preview}
    >
      <span className="analysis-info">
        <Spinner />
        <span>
          <strong>{title}</strong>
          <span>{subtitle}</span>
        </span>
      </span>
      <span className="camera-warning">
        {food ? <Coffee size={23} strokeWidth={2.2} /> : <Zap size={21} />}
        {warnings[kind]}
      </span>
    </button>
  );
}

export function CameraScreen({ app, vision }: { app: App; vision: boolean }) {
  const { alarm, phase, level } = app;
  const [stage, setStage] = useState<Stage>(app.camera.open ? "ready" : "preview");
  const [flash, setFlash] = useState(false);
  const [coffee, setCoffee] = useState(false);
  const [live, setLive] = useState(false);
  const [facing, setFacing] = useState<"user" | "environment">("user");
  const [still, setStill] = useState("");
  const [error, setError] = useState("");
  const [answer, setAnswer] = useState<Judgment | null>(null);
  const [countdown, setCountdown] = useState(3);
  const [code, setCode] = useState("");
  const holder = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const upload = useRef<HTMLInputElement>(null);
  const frames = useRef<Frame[]>([]);
  const token = useRef(0);
  const proof = alarm.proof;
  const isVideo = proof === "video";
  const isGps = proof === "gps";
  const isCode = proof === "barcode";
  const sample = samples[alarm.kind];
  const bg = still || sampleUrl(coffee ? "kopi-susu" : sample);
  const result = app.run?.result ?? answer;
  const ready = stage === "ready";
  const showing = phase === "ringing";
  const id = app.active;

  const stopVideo = useCallback(() => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    if (holder.current) holder.current.srcObject = null;
    setLive(false);
  }, []);
  const resetCapture = useCallback(
    (next: Stage = "ready") => {
      token.current++;
      stopVideo();
      frames.current = [];
      setStill("");
      setAnswer(null);
      setStage(next);
      setError("");
      setCode("");
      setCountdown(3);
      setCoffee(false);
    },
    [stopVideo],
  );
  useEffect(
    () => () => {
      token.current++;
      stream.current?.getTracks().forEach((t) => t.stop());
      frames.current = [];
    },
    [],
  );
  useEffect(() => {
    if (!(live || stage === "connecting") || (id === 3 && showing)) return;
    const timer = window.setTimeout(() => resetCapture(), 0);
    return () => clearTimeout(timer);
  }, [id, live, showing, stage, resetCapture]);

  function fail(message: string) {
    stopVideo();
    setStage("error");
    setError(message);
  }
  async function startCamera(direction: "user" | "environment") {
    const request = ++token.current;
    stopVideo();
    setStage("connecting");
    setStill("");
    setFacing(direction);
    setCoffee(false);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: direction }, width: { ideal: 1024 }, height: { ideal: 1280 } },
      });
      if (token.current !== request || !holder.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current = media;
      holder.current.srcObject = media;
      await holder.current.play();
      if (token.current === request) {
        setLive(true);
        setStage("ready");
      }
    } catch {
      if (token.current === request)
        fail("Kamera belum bisa dibuka. Izinkan akses kamera di peramban, atau gunakan bukti contoh.");
    }
  }
  function toggleFlash() {
    const track = stream.current?.getVideoTracks()[0];
    if (track && (track.getCapabilities?.() as MediaTrackCapabilities & { torch?: boolean })?.torch) {
      void track.applyConstraints({ advanced: [{ torch: !flash } as MediaTrackConstraintSet] }).catch(() => {});
    }
    setFlash(!flash);
  }
  async function analyze(demo?: Sample) {
    const request = ++token.current;
    setStage("checking");
    const list = frames.current;
    const payload = demo
      ? { sample: demo }
      : { image: list[0]?.image, frames: list.slice(1).map((f) => f.image) };
    try {
      const [response] = await Promise.all([
        fetch("/api/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mission_type: alarm.kind, proof, strictness_level: level, ...payload }),
        }),
        pause(1650),
      ]);
      const verdict = await response.json();
      if (token.current !== request) return;
      if (!response.ok || typeof verdict?.is_valid !== "boolean") {
        fail(verdict.error ?? "Gagal memeriksa bukti. Coba lagi.");
        return;
      }
      frames.current = [];
      setStage("result");
      setAnswer(verdict);
      if (verdict.is_valid && verdict.alarm_action === "STOP") app.complete(verdict);
    } catch {
      if (token.current === request) fail("Koneksi lagi ngambek. Coba periksa bukti lagi, ya.");
    }
  }
  function matchCode(value: string) {
    void analyze((alarm.barcode ? value === alarm.barcode : /^\d{4,24}$/.test(value)) ? "lokal" : "kode-salah");
  }
  async function inspect(list: Frame[], request: number) {
    if (token.current !== request) return;
    const frame = list[0];
    frames.current = list;
    setStill(list[list.length - 1].image);
    stopVideo();
    if (isCode) {
      const found = await readBarcode(frame).catch(() => null);
      if (token.current !== request) return;
      if (!found) {
        setStage("code");
        return;
      }
      matchCode(found);
      return;
    }
    if (proof === "sleep") {
      const powered = await charging().catch(() => undefined);
      if (token.current !== request) return;
      if (frame.light > 85 || powered === false) {
        fail(
          frame.light > 85
            ? "Kamar masih terang. Matikan lampu dulu, ya."
            : "HP belum dicas. Pasang kabel dulu!",
        );
        return;
      }
      if (powered === undefined) {
        setStage("battery");
        return;
      }
      void analyze("lokal");
      return;
    }
    if (list.every((f) => f.contrast < 5 || f.light < 10)) {
      void analyze("gelap");
      return;
    }
    if (vision) setStage("consent");
    else void analyze("lokal");
  }
  async function shutter() {
    const request = ++token.current;
    try {
      const list: Frame[] = [];
      if (live && holder.current) list.push(captureFrame(holder.current));
      if (isVideo) {
        setStage("recording");
        for (let t = 3; t > 0; t--) {
          setCountdown(t);
          await pause(1000);
          if (token.current !== request) return;
          if (live && holder.current && t <= 2) list.push(captureFrame(holder.current));
        }
      }
      if (list.length) await inspect(list, request);
      else await analyze(coffee ? "kopi" : "contoh");
    } catch {
      if (request === token.current) fail("Buktinya belum tertangkap. Coba ulangi, ya.");
    }
  }
  async function getLocation() {
    const request = ++token.current;
    setStage("connecting");
    try {
      await locate();
      if (request === token.current) await analyze("lokal");
    } catch (e) {
      if (request === token.current) fail((e as Error).message);
    }
  }
  function leave() {
    resetCapture(app.camera.open ? "ready" : "preview");
    if (phase === "done") app.goHome();
    else app.jump(2);
  }
  function retry() {
    resetCapture();
    setCoffee(false);
  }
  const simulate = !live || !vision;
  const actionText = isVideo ? "Rekam 3 detik" : isGps ? "Lokasi contoh" : isCode ? "Scan kode" : "Ambil foto";
  const startReal = () =>
    isGps ? getLocation() : startCamera(isCode || proof === "sleep" ? "environment" : "user");
  return (
    <div className={`os-screen camera-screen ${flash ? "flash" : ""}`} style={theme(level)}>
      <div className="camera-image" style={{ backgroundImage: `url('${bg}')` }} />
      <video className={live ? `viewing ${facing}` : ""} ref={holder} playsInline autoPlay muted />
      <div className="camera-gradient" />
      <StatusBar time={app.time} light />
      <div className="camera-heading">
        <button aria-label="Tutup kamera" onClick={leave}>
          <X size={24} strokeWidth={2.3} />
        </button>
        <h2>Verifikasi {alarm.title}</h2>
        <button aria-label="Lampu kilat" aria-pressed={flash} onClick={toggleFlash}>
          {flash ? <ZapOff size={22} /> : <Zap size={23} fill="currentColor" />}
        </button>
      </div>
      {showing && (ready || ["checking", "preview", "recording"].includes(stage)) && (
        <>
          <div aria-hidden className={`finder ${stage === "checking" ? "scanning" : ""}`}>
            <i />
            <i />
            <i />
            <i />
          </div>
          {stage === "preview" && (
            <button
              className="tap-photo"
              aria-label="Buka kontrol kamera"
              onClick={() => {
                app.setActive(3);
                setStage("ready");
              }}
            />
          )}
          {(stage === "preview" || stage === "checking") && (
            <Analysis app={app} preview={stage === "preview"} onClick={() => analyze("contoh")} />
          )}
          {(ready || stage === "recording") && (
            <>
              <div className="photo-mode">
                {stage === "recording"
                  ? `● 00:0${countdown}`
                  : live
                    ? `${vision ? "Kamera" : "Kamera · Simulasi"}`
                    : `${coffee ? "Kopi susu" : "Bukti contoh"} · Simulasi`}
              </div>
              <div className="capture-zone">
                <p>
                  {!live
                    ? alarm.kind === "makan_siang" && proof === "photo"
                      ? "Tunjukkan makanannya, gak perlu selfie."
                      : tips[alarm.kind]
                    : simulate && !isCode && proof !== "sleep"
                      ? "Simulasi lokal. Isi foto tidak dinilai AI."
                      : "Bukti tidak disimpan di server Paksa-In."}
                </p>
                <div className="capture-controls">
                  <button
                    disabled={!ready}
                    aria-label={live ? "Gunakan contoh" : coffee ? "Pilih contoh benar" : "Coba kopi susu"}
                    onClick={() => {
                      if (live) retry();
                      else setCoffee(!coffee);
                    }}
                  >
                    <span
                      className="thumb"
                      style={{ backgroundImage: `url('${sampleUrl(live || coffee ? sample : "kopi-susu")}')` }}
                    />
                    {live || coffee ? "Contoh" : "Coba kopi"}
                  </button>
                  <button className="take-photo" onClick={shutter} disabled={!ready} aria-label={actionText}>
                    <span
                      className={`shutter ${isVideo ? "video-mode" : ""} ${stage === "recording" ? "record" : ""}`}
                    >
                      <i>{isGps ? <MapPin /> : isCode ? <ScanBarcode /> : null}</i>
                    </span>
                    {stage === "recording" ? "Merekam..." : actionText}
                  </button>
                  <button
                    disabled={!ready}
                    onClick={() =>
                      live ? startCamera(facing === "user" ? "environment" : "user") : startReal()
                    }
                  >
                    <span className="real-cam">
                      {live ? <SwitchCamera /> : isGps ? <MapPin /> : <Camera />}
                    </span>
                    {live ? "Balik" : isGps ? "GPS asli" : "Kamera asli"}
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
      {phase === "snoozed" && (
        <div className="camera-glass camera-state">
          <h3>Alarm masih ditunda</h3>
          <p>Balik dulu ke alarm buat mulai lagi.</p>
          <button className="primary" onClick={leave}>
            Lihat Alarm
          </button>
        </div>
      )}
      {phase !== "snoozed" && result && (
        <div className="camera-glass camera-state" role="status">
          <Emoji name={result.is_valid ? "halo" : personality[level].emoji} size={64} />
          <h3>{result.is_valid ? "Misi berhasil!" : "Bukti ditolak!"}</h3>
          <span className="detected">{still && !vision ? "Simulasi lokal" : result.detected_object}</span>
          <p>{result.roast_message}</p>
          {result.is_valid ? (
            <button className="primary" onClick={leave}>
              <Check size={22} />
              Kembali ke Hari Ini
            </button>
          ) : (
            <button className="primary" onClick={retry}>
              <RefreshCw size={19} />
              Coba Lagi
            </button>
          )}
        </div>
      )}
      {showing && stage === "connecting" && (
        <div className="camera-glass camera-state">
          <Spinner />
          <h3>{isGps ? "Mencari lokasi..." : "Membuka kamera..."}</h3>
          <button className="secondary" onClick={retry}>
            Batal
          </button>
        </div>
      )}
      {showing && stage === "consent" && (
        <div className="camera-glass camera-state">
          <h3>Kirim bukti ke AI?</h3>
          <p>
            {isVideo ? "Tiga cuplikan dari video ini" : "Foto ini"} akan diproses oleh OpenAI untuk memeriksa
            misi. Paksa-In tidak menyimpan gambarnya.
          </p>
          <button className="primary" onClick={() => analyze()}>
            Verifikasi dengan AI
          </button>
          <button className="secondary" onClick={retry}>
            Ambil ulang
          </button>
        </div>
      )}
      {showing && stage === "code" && (
        <div className="camera-glass camera-state">
          <h3>Kode belum terbaca</h3>
          <p>Ketik angka di bawah barcode kemasan.</p>
          <input
            aria-label="Kode kemasan"
            placeholder="Kode barcode"
            value={code}
            inputMode="numeric"
            maxLength={24}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          />
          <button className="primary" disabled={code.length < 4} onClick={() => matchCode(code)}>
            Periksa kode
          </button>
          <button className="secondary" onClick={retry}>
            Scan ulang
          </button>
        </div>
      )}
      {showing && stage === "battery" && (
        <div className="camera-glass camera-state">
          <h3>Lampu sudah mati.</h3>
          <p>Status baterai tidak terbaca di perangkat ini. HP kamu sudah dicas?</p>
          <button className="primary" onClick={() => analyze("lokal")}>
            Ya, HP sudah dicas
          </button>
          <button className="secondary" onClick={retry}>
            Coba lagi
          </button>
        </div>
      )}
      {showing && stage === "error" && (
        <div className="camera-glass camera-state">
          <h3>Bukti belum masuk</h3>
          <p>{error}</p>
          <button className="primary" onClick={retry}>
            Kembali ke contoh
            <ChevronRight size={19} />
          </button>
          {!isVideo && !isGps && (
            <button className="secondary" onClick={() => upload.current?.click()}>
              <ImagePlus size={19} />
              Pilih foto
            </button>
          )}
        </div>
      )}
      <input
        type="file"
        ref={upload}
        hidden
        accept="image/*"
        onChange={async (e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          if (!file) return;
          const request = ++token.current;
          try {
            await inspect([await loadFrame(file)], request);
          } catch {
            if (request === token.current) fail("Foto tidak terbaca. Gunakan gambar yang lebih kecil.");
          }
        }}
      />
      <HomeLine light />
    </div>
  );
}

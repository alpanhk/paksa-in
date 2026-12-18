import { useState } from "react";
import { AlarmClock, BellRing, Check, Clock3, Heart, Send, Timer, Volume2, VolumeX } from "lucide-react";
import { elapsed, personality, proofAction, proofLabel, type Level, type Kind } from "@/lib/model";
import { AlarmGlyph, CameraGlyph, Emoji, HomeLine, ProofIcon, Sheet, StatusBar, theme } from "./ios";
import { CepuSheet } from "./editors";
import type { App } from "./use-paksa";

const words: Record<Level, Record<Kind, string[]>> = {
  psycho: {
    makan_siang: ["Woy! Mau mati", "kelaparan?!", "Buruan makan"],
    minum_air: ["WOY! Kamu", "bukan kaktus.", "Minum dulu"],
    gerak: ["Badan apa", "udang rebus?!", "Gerak sana"],
    tidur: ["Matanya tutup,", "bukan buka", "satu video lagi"],
    obat: ["Jadwal obat!", "Jangan cuma", "ingat mantan"],
    touch_grass: ["Sana keluar!", "Rumput udah", "kangen kamu"],
    skincare: ["Skincare mahal", "jangan cuma", "jadi pajangan"],
  },
  sarkas: {
    makan_siang: ["Kerja terus.", "Lambungmu", "digaji juga"],
    minum_air: ["Masih hidup?", "Coba disiram", "dulu, bestie"],
    gerak: ["Punggungmu", "udah mirip", "udang, lho"],
    tidur: ["Udah malam.", "Drama orang", "bisa besok"],
    obat: ["Bisa inget dia,", "masa jadwal", "obat lupa"],
    touch_grass: ["Coba main", "di luar. Gratis,", "gak perlu Wi-Fi"],
    skincare: ["Glow up gak", "cukup modal", "filter, bestie"],
  },
  lembut: {
    makan_siang: ["Perutnya udah", "bunyi? Yuk,", "makan dulu"],
    minum_air: ["Yuk, istirahat", "dan minum", "air sebentar"],
    gerak: ["Regangkan", "badanmu dulu,", "pelan-pelan"],
    tidur: ["Hari yang", "panjang, ya?", "Yuk, tidur"],
    obat: ["Waktunya", "cek jadwal", "obatmu, ya"],
    touch_grass: ["Yuk, jalan", "sebentar cari", "udara segar"],
    skincare: ["Waktunya", "rawat dirimu", "sebentar"],
  },
};
function Alternate({ app }: { app: App }) {
  const done = app.phase === "done";
  return (
    <div className="alternate">
      <StatusBar time={app.time} light />
      <Emoji name={done ? "halo" : "tidur"} size={108} />
      <h3>{app.alarm.title}</h3>
      <strong>{done ? "Misi beres!" : elapsed(app.remaining)}</strong>
      <p>{done ? app.run?.result?.roast_message : `Alarm ditunda 5 menit. Sisa snooze: ${app.allowed}×.`}</p>
      <button className="alarm-action" onClick={() => (done ? app.goHome() : app.launch(app.alarm, app.level))}>
        {done ? <Check /> : <BellRing />}
        {done ? "Kembali ke Hari Ini" : "Bunyikan Sekarang"}
      </button>
      {done && (
        <button className="minor-action" onClick={() => app.launch(app.alarm, app.level)}>
          Coba alarm lagi
        </button>
      )}
    </div>
  );
}
export function AlarmScreen({ app }: { app: App }) {
  const { level, phase, alarm, remaining, allowed, profile, time } = app;
  const [panel, setPanel] = useState<"cepu" | "fine" | "info" | null>(null);
  const [recipient, setRecipient] = useState(0);
  const extreme = level === "psycho";
  const gentle = level === "lembut";
  const [line1, line2, line3] = words[level][alarm.kind];
  const compactContacts = profile.contacts.map(({ name }) => name).join("").length > 24;
  const shortName = (name: string) => (compactContacts && name.length > 7 ? name.split(/\s+/)[0] : name);
  const primary = shortName(profile.contacts[0].name);
  const islandLabel =
    primary.length > 9
      ? "Mode Cepu"
      : `Cepu ke ${primary}${remaining > 0 && primary.length <= 5 ? " dlm" : ""}`;
  function report(i = 0) {
    setRecipient(i);
    setPanel("cepu");
  }
  const close = () => setPanel(null);
  const proof = alarm.proof;
  return (
    <div className={`os-screen alarm-screen ${level}`} style={theme(level)}>
      <div className="alarm-glow" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      {phase !== "ringing" ? (
        <Alternate app={app} />
      ) : (
        <>
          <div className="alarm-top">
            <span>{time.replace(":", ".")}</span>
            <button className="countdown-island" onClick={() => (extreme ? report() : setPanel("info"))}>
              <AlarmClock size={25} strokeWidth={2.55} />
              {extreme ? (
                <>
                  <span>{islandLabel}</span>
                  <b>{remaining ? elapsed(remaining) : "Aktif"}</b>
                </>
              ) : (
                <span>
                  Mode {personality[level].title} · {allowed}× snooze
                </span>
              )}
            </button>
            <button
              className={`wave ${app.sound ? "wave-on" : ""}`}
              onClick={app.toggleSound}
              title={app.sound ? "Matikan suara" : "Aktifkan suara"}
              aria-label={app.sound ? "Matikan suara alarm" : "Aktifkan suara alarm"}
            >
              {[8, 18, 28, 14, 22, 9].map((h, i) => (
                <i key={h} style={{ height: h, animationDelay: `${-i * 0.18}s` }} />
              ))}
            </button>
          </div>
          <div className="alarm-body">
            <div className="alarm-heading">
              <AlarmGlyph size={28} />
              <h2>{alarm.title}</h2>
            </div>
            <p className="alarm-mission">Misi Wajib: {proofLabel(alarm)}</p>
            <div className="ringing-time" aria-label={time}>
              {time.slice(0, 2)}
              <span>:</span>
              {time.slice(3)}
            </div>
            <p className="scold" key={`${level}-${alarm.kind}`}>
              {line1}
              <br />
              {line2}
              <br />
              {line3}
              <em>
                {extreme ? "!!" : gentle ? "!" : ["makan_siang", "obat"].includes(alarm.kind) ? "?" : "!"}
              </em>
            </p>
          </div>
          <div className="alarm-bottom">
            {extreme ? (
              <div className="alarm-glass">
                <button className="consequence-copy" onClick={() => report()}>
                  <span className="send-icon">
                    <Send size={34} strokeWidth={1.8} />
                  </span>
                  <span>
                    <strong>Mode Cepu Aktif</strong>
                    {remaining ? (
                      <>
                        Kalau gak selesai dalam <b>{elapsed(remaining)}</b>, foto muka kucelmu bakal dikirim ke:
                      </>
                    ) : (
                      <>Waktu habis! Draf laporan siap. Ketuk untuk tinjau di WhatsApp.</>
                    )}
                  </span>
                </button>
                <div className="contact-pills">
                  {profile.contacts.map((c, i) => (
                    <button key={i} onClick={() => report(i)} title={c.name} aria-label={c.name}>
                      <Emoji name={["mama", "pacar", "kontak"][i]} size={21} />
                      <span>{shortName(c.name)}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <button className="alarm-glass soft-rules" onClick={() => setPanel("info")}>
                {gentle ? <Heart size={34} /> : <Timer size={34} />}
                <span>
                  <strong>{gentle ? "Santai, aku tungguin." : "Snooze juga ada batasnya."}</strong>
                  {allowed
                    ? `Masih bisa tunda ${allowed}×, masing-masing 5 menit. ${gentle ? "Pelan-pelan aja, ya." : "Jangan keenakan, ya."}`
                    : "Jatah snooze udah habis. Yuk, beresin misinya dulu."}
                </span>
              </button>
            )}
            <button className="alarm-action" onClick={app.openCamera}>
              {proof === "selfie" || proof === "photo" ? (
                <CameraGlyph size={43} />
              ) : (
                <ProofIcon proof={proof} size={37} />
              )}
              {proofAction(alarm)}
            </button>
            {extreme ? (
              <button className="minor-action" onClick={() => setPanel("fine")}>
                {app.run?.fined ? "Denda Rp5.000 tercatat" : "Saya mengaku malas (Denda Rp5.000)"}
              </button>
            ) : (
              <button className="minor-action" disabled={!allowed} onClick={app.snooze}>
                {!allowed
                  ? "Jatah snooze habis"
                  : gentle
                    ? `Tunda 5 menit (${allowed}× lagi)`
                    : "Iya deh, aku emang pemalas"}
              </button>
            )}
          </div>
          {panel === "cepu" && <CepuSheet app={app} close={close} recipient={recipient} />}
          {panel === "fine" && (
            <Sheet heading="Ngaku malas?" onClose={close}>
              <div className="cepu-preview">
                <Emoji name="sarkas" size={74} />
                <strong>Denda Rp5.000</strong>
              </div>
              <p className="sheet-copy">
                {app.run?.fined
                  ? "Pengakuanmu sudah dicatat. Misinya tetap harus selesai."
                  : "Denda cuma simulasi dan dicatat di Hukuman. Tidak ada pembayaran sungguhan. Alarm tetap bunyi sampai ada bukti."}
              </p>
              {!app.run?.fined && (
                <button
                  className="primary"
                  style={{ backgroundColor: "#f12842" }}
                  onClick={() => {
                    app.admit();
                    close();
                  }}
                >
                  Iya, catat dendanya
                </button>
              )}
              <button className="secondary" onClick={close}>
                Balik ke misi
              </button>
            </Sheet>
          )}
          {panel === "info" && (
            <Sheet heading={`Mode ${personality[level].title}`} onClose={close}>
              <p className="sheet-copy">
                Kamu masih bisa snooze {allowed} kali. Sekali tunda, alarm bakal bunyi lagi setelah 5 menit.
                Tetap butuh bukti buat mematikannya.
              </p>
              <button className="primary" onClick={app.toggleSound}>
                {app.sound ? <VolumeX /> : <Volume2 />}
                {app.sound ? "Bisukan suara demo" : "Aktifkan suara demo"}
              </button>
              {Boolean(allowed) && (
                <button
                  className="secondary"
                  onClick={() => {
                    app.snooze();
                    close();
                  }}
                >
                  <Clock3 size={18} />
                  Tunda 5 menit
                </button>
              )}
            </Sheet>
          )}
        </>
      )}
      <HomeLine light={!panel} />
    </div>
  );
}

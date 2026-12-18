import { useState } from "react";
import {
  AlarmClock,
  Camera,
  Check,
  ChevronRight,
  CircleMinus,
  Clock3,
  MapPin,
  Play,
  Plus,
  Send,
  Share,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import {
  activities,
  kinds,
  personality,
  proofLabel,
  proofs,
  tones,
  whatsappLink,
  type Alarm,
  type Contact,
  type Kind,
  type Proof,
} from "@/lib/model";
import { playTone } from "@/lib/sound";
import { ActivityBubble, Emoji, Sheet, Switch } from "./ios";
import type { App } from "./use-paksa";

type EditorProps = { app: App; close: () => void };
export function ContactEditor({ app, close }: EditorProps) {
  const [items, setItems] = useState(app.profile.contacts);
  const [error, setError] = useState("");
  function edit(index: number, value: Partial<Contact>) {
    setItems(items.map((c, i) => (index === i ? { ...c, ...value } : c)));
    setError("");
  }
  function save() {
    const contacts = items.map((c) => ({ name: c.name.trim(), phone: c.phone.replace(/[\s()-]/g, "") }));
    if (contacts.some((c) => !c.name)) {
      setError("Nama kontak belum diisi.");
      return;
    }
    if (contacts.some((c) => c.phone && !/^\+?\d{7,15}$/.test(c.phone))) {
      setError("Gunakan nomor WhatsApp dengan 7–15 angka.");
      return;
    }
    app.update((p) => ({ ...p, contacts }));
    close();
    app.notify("Kontak Cepu disimpan.");
  }
  return (
    <Sheet heading="Kontak Cepu" onClose={close} action={<button onClick={save}>Simpan</button>}>
      <p className="sheet-copy">Siapa yang boleh tahu kamu ngeles? Kontak pertama muncul di Dynamic Island.</p>
      {items.map((c, i) => (
        <div className="contact-field" key={i}>
          <div className="group-label">
            Kontak {i + 1}
            {i === 0 && " · Utama"}
          </div>
          <div className="group">
            <label className="row">
              <span>Nama</span>
              <input
                value={c.name}
                placeholder="Nama kontak"
                maxLength={16}
                onChange={(e) => edit(i, { name: e.target.value })}
              />
            </label>
            <label className="row">
              <span>WhatsApp</span>
              <input
                type="tel"
                maxLength={21}
                value={c.phone}
                placeholder="+62 812 …"
                onChange={(e) => edit(i, { phone: e.target.value })}
              />
            </label>
          </div>
          {items.length > 1 && (
            <button
              className="delete-contact"
              aria-label={`Hapus kontak ${i + 1}`}
              onClick={() => setItems(items.filter((_, j) => j !== i))}
            >
              <CircleMinus size={20} />
            </button>
          )}
        </div>
      ))}
      {items.length < 3 && (
        <button className="secondary" onClick={() => setItems([...items, { name: "", phone: "" }])}>
          <Plus size={20} />
          Tambah Kontak
        </button>
      )}
      <p className="note">
        Nomor boleh dikosongkan untuk memilih penerima di WhatsApp. Pesan dan foto tidak dikirim otomatis.
      </p>
      {error && (
        <p className="text-danger" role="alert">
          {error}
        </p>
      )}
      <button className="primary" onClick={save}>
        Simpan Kontak
      </button>
    </Sheet>
  );
}

export function CepuSheet({
  app,
  close,
  recipient = 0,
  message,
}: EditorProps & { recipient?: number; message?: string }) {
  const [editing, setEditing] = useState(false);
  const [which, setWhich] = useState(recipient);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [error, setError] = useState("");
  const contact = app.profile.contacts[which] ?? app.profile.contacts[0];
  const text = (message ?? app.report).replace(/^Halo [^,]+,/, `Halo ${contact.name},`);
  if (editing) return <ContactEditor app={app} close={() => setEditing(false)} />;
  async function share() {
    if (!attachment) return;
    if (!navigator.canShare?.({ files: [attachment] })) {
      setError("Perangkat ini belum bisa berbagi file. Buka WhatsApp lalu lampirkan fotomu langsung di sana.");
      return;
    }
    try {
      await navigator.share({ files: [attachment], text });
    } catch (e) {
      if ((e as Error).name !== "AbortError") setError("Gagal berbagi, coba lagi dari WhatsApp.");
    }
  }
  return (
    <Sheet heading="Mode Cepu" onClose={close} action={<button onClick={() => setEditing(true)}>Edit</button>}>
      <div className="cepu-preview">
        <Emoji name="api" size={48} />
        <strong>{message || !app.remaining ? "Draf laporan siap!" : "Tiga menit. Gak pakai tawar."}</strong>
      </div>
      <p className="sheet-copy">
        Di mode Psycho, telat 3 menit otomatis bikin draf laporan di Hukuman. Kamu tetap yang menekan kirim.
      </p>
      <div className="group">
        {app.profile.contacts.map((c, i) => (
          <button key={i} className="row" onClick={() => setWhich(i)}>
            <span>
              <Emoji name={["mama", "pacar", "kontak"][i]} size={23} />
              {c.name}
            </span>
            {c === contact && <Check size={20} style={{ color: "#ef233e" }} />}
          </button>
        ))}
      </div>
      <p className="report">{text}</p>
      {!message && app.remaining > 5 && app.level === "psycho" && (
        <button
          className="secondary"
          onClick={() => {
            app.skipTime();
            close();
          }}
        >
          <Clock3 size={20} />
          Simulasikan sisa 5 detik
        </button>
      )}
      {attachment ? (
        <div className="row">
          <span>1 foto terlampir</span>
          <button
            aria-label="Hapus foto"
            onClick={() => {
              setAttachment(null);
              setError("");
            }}
          >
            <X size={20} />
          </button>
        </div>
      ) : (
        <label className="attach-photo">
          <Camera size={19} />
          Tambah foto sendiri
          <input
            type="file"
            capture="user"
            accept="image/*"
            onChange={(e) => setAttachment(e.target.files?.[0] ?? null)}
          />
        </label>
      )}
      {error && (
        <p className="note" role="alert">
          {error}
        </p>
      )}
      {attachment && !error ? (
        <button className="primary" onClick={share}>
          <Share size={19} />
          Pilih WhatsApp & Kirim
        </button>
      ) : (
        <a className="primary" rel="noreferrer" href={whatsappLink(contact, text)} target="_blank">
          <Send size={19} />
          Buka di WhatsApp
        </a>
      )}
    </Sheet>
  );
}
const options: Record<Kind, Proof[]> = {
  makan_siang: ["selfie", "photo"],
  minum_air: ["video", "photo"],
  gerak: ["video", "photo"],
  tidur: ["sleep", "photo"],
  obat: ["barcode", "photo"],
  touch_grass: ["gps", "photo"],
  skincare: ["photo", "selfie"],
};
export function AlarmEditor({ app, initial, close }: EditorProps & { initial: Alarm }) {
  const [alarm, setAlarm] = useState(initial);
  const [contact, setContact] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const fresh = !app.profile.alarms.some((a) => a.id === initial.id);
  const edit = (patch: Partial<Alarm>) => {
    setAlarm({ ...alarm, ...patch });
    setError("");
  };
  function changeKind(kind: Kind) {
    const automaticTitle =
      !alarm.title.trim() || Object.values(activities).some((act) => act.name === alarm.title);
    edit({
      kind,
      title: automaticTitle ? activities[kind].name : alarm.title,
      proof: activities[kind].defaultProof,
    });
  }
  function save(launch = false) {
    if (!alarm.title.trim() || !alarm.time) {
      setError("Judul dan jamnya isi dulu, ya!");
      return;
    }
    if (alarm.proof === "barcode" && alarm.barcode && alarm.barcode.length < 4) {
      setError("Kode harus berisi minimal 4 angka.");
      return;
    }
    if (fresh && app.profile.alarms.length >= 48) {
      setError("Maksimal 48 alarm per hari.");
      return;
    }
    const changed = { ...alarm, title: alarm.title.trim(), done: initial.time === alarm.time && alarm.done };
    app.update((p) => ({
      ...p,
      alarms: [...p.alarms.filter((a) => a.id !== changed.id), changed].sort((a, b) =>
        a.time.localeCompare(b.time),
      ),
    }));
    close();
    if (launch) app.launch(changed);
    else app.notify(fresh ? "Alarm baru ditambahkan." : "Alarm disimpan.");
  }
  if (contact) return <ContactEditor app={app} close={() => setContact(false)} />;
  if (confirm)
    return (
      <Sheet heading="Hapus Alarm?" onClose={() => setConfirm(false)}>
        <p className="sheet-copy">
          Yakin mau hapus {initial.title} jam {initial.time}? Emak gak akan ngingetin lagi.
        </p>
        <button
          className="primary"
          style={{ background: "#ef2243" }}
          onClick={() => {
            app.update((p) => ({ ...p, alarms: p.alarms.filter((a) => a.id !== initial.id) }));
            close();
            app.notify("Alarm dihapus.");
          }}
        >
          Hapus Alarm
        </button>
        <button className="secondary" onClick={() => setConfirm(false)}>
          Batal
        </button>
      </Sheet>
    );
  return (
    <Sheet
      heading={fresh ? "Tambah Alarm" : "Detail Alarm"}
      onClose={close}
      action={<button onClick={() => save()}>Simpan</button>}
      tall
    >
      <div className="alarm-edit-top">
        <ActivityBubble kind={alarm.kind} />
        <input
          aria-label="Jam alarm"
          type="time"
          value={alarm.time}
          step={60}
          onChange={(e) => edit({ time: e.target.value })}
        />
        <Switch checked={alarm.enabled} label="Alarm aktif" onChange={(enabled) => edit({ enabled })} />
      </div>
      <div className="group">
        <label className="row">
          <span>Aktivitas</span>
          <select value={alarm.kind} onChange={(e) => changeKind(e.target.value as Kind)}>
            {kinds.map((key) => (
              <option key={key} value={key}>
                {activities[key].label}
              </option>
            ))}
          </select>
        </label>
        <label className="row">
          <span>Nama misi</span>
          <input
            value={alarm.title}
            maxLength={35}
            placeholder="Mis. Sarapan"
            onChange={(e) => edit({ title: e.target.value })}
          />
        </label>
        <div className="row">
          <span>Nada dering</span>
          <select
            className="tone-select"
            aria-label="Nada dering"
            value={alarm.tone}
            onChange={(e) => edit({ tone: e.target.value as Alarm["tone"] })}
          >
            {tones.map((tone) => (
              <option key={tone}>{tone}</option>
            ))}
          </select>
          <button
            className="link"
            aria-label="Dengarkan nada dering"
            onClick={() => {
              if (!playTone(alarm.tone)) app.notify("Audio tidak didukung.");
            }}
          >
            <Volume2 size={21} />
          </button>
        </div>
      </div>
      <h3 className="group-label">Misi verifikasi</h3>
      <div className="group">
        <label className="row">
          <span>Jenis bukti</span>
          <select value={alarm.proof} onChange={(e) => edit({ proof: e.target.value as Proof })}>
            {proofs
              .filter((k) => options[alarm.kind].includes(k))
              .map((k) => (
                <option key={k} value={k}>
                  {proofLabel({ kind: alarm.kind, proof: k })}
                </option>
              ))}
          </select>
        </label>
        {options[alarm.kind].includes("selfie") && (
          <div className="row">
            <span>
              <Camera size={19} />
              Wajib selfie
            </span>
            <Switch
              checked={alarm.proof === "selfie"}
              label="Wajib selfie"
              onChange={(yes) => edit({ proof: yes ? "selfie" : "photo" })}
            />
          </div>
        )}
        {alarm.proof === "barcode" && (
          <label className="row">
            <span>Kode obat</span>
            <input
              inputMode="numeric"
              value={alarm.barcode}
              maxLength={24}
              onChange={(e) => edit({ barcode: e.target.value.replace(/\D/g, "") })}
              placeholder="Kode kemasan"
            />
          </label>
        )}
        {alarm.proof === "gps" && (
          <div className="row">
            <span>
              <MapPin size={18} />
              Cek posisi tanpa menyimpan lokasi
            </span>
          </div>
        )}
        <button className="row" onClick={() => setContact(true)}>
          <span>Kontak Cepu</span>
          <small>{app.profile.contacts[0].name}</small>
          <ChevronRight size={17} />
        </button>
      </div>
      <p className="note">
        Alarm harian · Mode {personality[app.profile.level].title}. Bukti tetap wajib, tombol stop gak berlaku
        di sini.
      </p>
      {error && (
        <p className="text-danger" role="alert">
          {error}
        </p>
      )}
      <button className="primary" onClick={() => save(true)}>
        <Play size={18} fill="currentColor" />
        Simpan & Coba Alarm
      </button>
      {fresh ? (
        <button className="secondary" onClick={() => save()}>
          <AlarmClock size={19} />
          Simpan Alarm
        </button>
      ) : (
        <button className="delete-alarm" onClick={() => setConfirm(true)}>
          <Trash2 size={17} />
          Hapus Alarm
        </button>
      )}
    </Sheet>
  );
}

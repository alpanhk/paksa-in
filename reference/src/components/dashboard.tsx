import { useState, type ReactNode } from "react";
import {
  AlarmClock,
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  CirclePlus,
  Clock,
  Download,
  Flame,
  House,
  Info,
  LayoutDashboard,
  Pencil,
  Plus,
  Send,
  ShieldCheck,
  SquareCheck,
  UserRound,
  UsersRound,
  Volume2,
} from "lucide-react";
import {
  activities,
  clock,
  elapsed,
  makeAlarm,
  personality,
  progress,
  proofLabel,
  type Alarm,
  type LogEntry,
} from "@/lib/model";
import {
  ActivityBubble,
  ActivityRings,
  Emoji,
  HomeLine,
  KindIcon,
  Logo,
  ProofIcon,
  Sheet,
  StatusBar,
  Switch,
  theme,
} from "./ios";
import { LevelEmoji } from "./levels";
import { AlarmEditor, CepuSheet, ContactEditor } from "./editors";
import type { App, Tab } from "./use-paksa";

const tabs = [
  { id: "today", label: "Hari Ini", icon: House },
  { id: "missions", label: "Misi", icon: SquareCheck },
  { id: "consequences", label: "Hukuman", icon: Flame },
  { id: "profile", label: "Profil", icon: UserRound },
] as const;
type Panel = "progress" | "inbox" | "contact" | "widget" | "help" | "edit" | "name" | "report";

function Greeting({ app, pending }: { app: App; pending: Alarm[] }) {
  const { name, level } = app.profile;
  const next = pending.find((a) => a.enabled);
  const meal = next?.kind === "makan_siang";
  const drink = next?.kind === "minum_air";
  const nick = name === "Bro" ? "bro" : name;
  const words = {
    lembut: [
      meal ? "Yuk, makan" : drink ? "Yuk, minum" : "Tetap sehat",
      "sebentar!",
      "Sibuk boleh, lupa jaga diri jangan.\nAku ingetin pelan-pelan, ya.",
    ],
    sarkas: [
      meal ? "Udah makan" : drink ? "Udah minum" : "Masih kuat",
      meal || drink ? `belum, ${nick}?` : `kan, ${nick}?`,
      meal
        ? "Jangan pura-pura sibuk ya.\nLambungmu udah kirim protes!"
        : drink
          ? "Kaktus aja butuh air, bestie.\nMasa kamu kalah sama tanaman?"
          : "Scrolly-nya lanjut nanti aja.\nMisi kamu masih nunggu, tuh.",
    ],
    psycho: [
      "WOY! Udah",
      meal ? "makan?!" : drink ? "minum?!" : "siap?!",
      "Gak ada alasan. Gak ada snooze.\nEmak udah pegang nomor kontakmu!",
    ],
  }[level];
  let [first, second, caption] = words;
  if (level === "lembut" && !meal && !drink) second = "hari ini, ya!";
  if (!next) {
    first = "Jadwalmu";
    second = "beres!";
    caption = "Santai dulu, kamu layak istirahat.\nBesok ketemu Emak lagi, ya.";
  }
  return (
    <div className="greeting">
      <h2>
        {first}
        <br />
        <span className={second.length > 16 ? "long-name" : ""}>
          {second}{" "}
          <Emoji
            name={!next || level === "lembut" ? "halo" : level === "sarkas" ? "kesal" : "marah"}
            size={32}
          />
        </span>
      </h2>
      <button className="mode-button" onClick={app.settings}>
        Mode: {personality[level].title}
        <Emoji name={level === "sarkas" ? "sarkas" : personality[level].emoji} size={19} />
      </button>
      <p>{caption}</p>
    </div>
  );
}
function ProgressCard({ app, onClick }: { app: App; onClick: () => void }) {
  const data = progress(app.profile.alarms);
  return (
    <button className="progress-card ios-card" onClick={onClick}>
      <ActivityRings data={data} />
      <span className="progress-about">
        <strong>Progres Bertahan Hidup</strong>
        <span className="progress-total">
          {data.percent}%<Info size={21} strokeWidth={1.8} />
        </span>
        <span className="metrics">
          {data.rings.map((r) => (
            <span key={r.kind}>
              <span className="mini-category" style={{ color: r.color }}>
                <KindIcon kind={r.kind} size={18} />
              </span>
              <span>
                {r.label}
                <b>
                  {r.done}/{r.total}
                </b>
              </span>
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}
function ProgressDetail({ app }: { app: App }) {
  const data = progress(app.profile.alarms);
  return (
    <div className="progress-detail">
      <ActivityRings data={data} size={165} />
      <h2>{data.percent}% beres!</h2>
      <p className="sheet-copy">
        {data.done} dari {data.sum} misi Makan, Minum, dan Gerak sudah terbukti. Misi lain gak masuk hitungan
        cincin.
      </p>
      <div className="group">
        {data.rings.map((r) => (
          <div key={r.kind} className="row">
            <span style={{ color: r.color }}>
              <KindIcon kind={r.kind} size={21} />
              {r.label}
            </span>
            <strong>
              {r.done} dari {r.total}
            </strong>
          </div>
        ))}
      </div>
    </div>
  );
}
function AlarmRow({ app, alarm, edit }: { app: App; alarm: Alarm; edit: () => void }) {
  const color = activities[alarm.kind].color;
  return (
    <div className={`alarm-row ios-card ${alarm.enabled ? "" : "off"}`}>
      <button className="alarm-label" onClick={edit} aria-label={`${alarm.time} ${alarm.title}, buka detail`}>
        <ActivityBubble kind={alarm.kind} />
        <span className="alarm-label-text">
          <strong>
            {alarm.time} – {alarm.title}
          </strong>
          <span>
            <ProofIcon proof={alarm.proof} />
            {alarm.done
              ? "Misi selesai"
              : alarm.proof === "selfie" && alarm.kind === "makan_siang"
                ? "Wajib Selfie Makanan"
                : proofLabel(alarm)}
          </span>
        </span>
      </button>
      {alarm.done ? (
        <span className="done-check">
          <Check size={20} strokeWidth={3} />
        </span>
      ) : (
        <Switch
          label={`Alarm ${alarm.title}`}
          checked={alarm.enabled}
          color={color}
          onChange={(enabled) => {
            app.update((p) => ({
              ...p,
              alarms: p.alarms.map((a) => (a.id === alarm.id ? { ...a, enabled } : a)),
            }));
          }}
        />
      )}
    </div>
  );
}
function LogList({ events, share }: { events: LogEntry[]; share: (message: string) => void }) {
  return (
    <div className="log-list">
      {events.map((item, i) => (
        <div className="log-item ios-card" key={`${item.timestamp}-${i}`}>
          <Emoji name={{ cepu: "api", fine: "marah", snooze: "tidur", done: "halo" }[item.type]} size={36} />
          <div>
            <strong>{item.title}</strong>
            <p>{item.text}</p>
            <small>
              {new Date(item.timestamp).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} ·{" "}
              {clock(new Date(item.timestamp))}
            </small>
          </div>
          {item.type === "cepu" && (
            <button className="link" aria-label="Buka laporan" onClick={() => share(item.text)}>
              <Send size={23} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
function Consequences({ app, share }: { app: App; share: (message: string) => void }) {
  const history = app.profile.events.filter((item) => item.type !== "done");
  const fines = history.filter((item) => item.type === "fine").length;
  const next = app.profile.alarms.find((a) => !a.done && a.enabled);
  return (
    <>
      <h2 className="tab-title">Hukuman</h2>
      <div className="fine-card ios-card">
        <div>
          <span>Total denda simulasi</span>
          <strong>Rp{(fines * 5000).toLocaleString("id-ID")}</strong>
        </div>
        <Emoji name="api" size={70} />
      </div>
      <p className="sheet-copy">
        Denda cuma buat bikin kamu mikir dua kali. Duitmu aman, reputasimu belum tentu.
      </p>
      <div className="group">
        <button className="row" onClick={app.settings}>
          <span>
            <ShieldCheck size={21} />
            Level {personality[app.profile.level].title}
          </span>
          <small>{personality[app.profile.level].snoozes}× snooze</small>
          <ChevronRight size={19} />
        </button>
        {next && (
          <button className="row" onClick={() => app.launch(next, "psycho")}>
            <span>
              <AlarmClock size={21} />
              Coba Mode Cepu
            </span>
            <ChevronRight size={19} />
          </button>
        )}
      </div>
      <h3 className="log-heading">Riwayat Hukuman</h3>
      {history.length ? (
        <LogList events={history} share={share} />
      ) : (
        <div className="empty-box ios-card">
          <Emoji name="halo" size={58} />
          <strong>Masih bersih, nih.</strong>
          <p>Kalau kamu snooze, kena denda, atau dicepuin, catatannya muncul di sini.</p>
        </div>
      )}
    </>
  );
}
function Settings({ app, open }: { app: App; open: (panel: Panel) => void }) {
  const { profile } = app;
  return (
    <>
      <h2 className="tab-title">Profil</h2>
      <button className="identity ios-card" onClick={() => open("name")}>
        <Logo />
        <span>
          <strong>{profile.name}</strong>
          <small>Teman ribut Emak-AI</small>
        </span>
        <Pencil size={19} />
      </button>
      <h3 className="group-label">Pengaturan</h3>
      <div className="group">
        <button className="row" onClick={app.settings}>
          <span>Level Kegalakan</span>
          <small>{personality[profile.level].title}</small>
          <LevelEmoji level={profile.level} size={24} />
          <ChevronRight size={17} />
        </button>
        <button className="row" onClick={() => open("contact")}>
          <span>
            <UsersRound size={21} />
            Kontak Cepu
          </span>
          <small>{profile.contacts.length} kontak</small>
          <ChevronRight size={17} />
        </button>
        <div className="row">
          <span>
            <Volume2 size={21} />
            Suara alarm
          </span>
          <Switch label="Suara alarm" checked={app.sound} onChange={app.toggleSound} />
        </div>
        <div className="row">
          <span>
            <Clock size={21} />
            Ikuti jam perangkat
          </span>
          <Switch
            label="Ikuti jam perangkat"
            checked={profile.live}
            onChange={(live) => app.update((p) => ({ ...p, live }))}
          />
        </div>
      </div>
      <p className="note">
        {profile.live
          ? "Alarm berbunyi sesuai jam lokal selama halaman ini terbuka. Progres diulang setiap pergantian hari."
          : "Waktu simulasi aktif. Nyalakan jam perangkat untuk menggunakan jadwal asli selama halaman terbuka."}
      </p>
      <div className="group">
        <button className="row" onClick={() => open("widget")}>
          <span>
            <LayoutDashboard size={19} />
            Widget & Dynamic Island
          </span>
          <ChevronRight size={18} />
        </button>
        <button className="row" onClick={() => open("help")}>
          <span>
            <CircleHelp size={20} />
            Cara Pakai
          </span>
          <ChevronRight size={18} />
        </button>
        <a className="row" href="/Paksa-In-SwiftUI.zip" download>
          <span>
            <Download size={20} />
            Unduh Proyek SwiftUI
          </span>
          <small>ZIP</small>
        </a>
      </div>
      <p className="profile-foot">Paksa-In · Emak-AI</p>
    </>
  );
}
function Widgets({ app }: { app: App }) {
  const next = app.profile.alarms.find((a) => !a.done && a.enabled) ?? app.alarm;
  return (
    <>
      <div className="widget-sample">
        <span>
          <Emoji name="marah" size={24} />
          05:00
        </span>
        <div>
          <ActivityBubble kind={next.kind} />
          <div>
            <strong>{next.title}</strong>
            <p>5 menit lagi · {next.time}</p>
          </div>
        </div>
      </div>
      <h3>Live Activity</h3>
      <p className="sheet-copy">
        Lima menit sebelum alarm, wajah Emak muncul di Dynamic Island dengan hitungan mundur. Ketuk untuk
        memulai misi lebih awal. Saat Mode Cepu aktif, pulau ini menampilkan penerima dan sisa waktu.
      </p>
      <h3>Widget Layar Kunci</h3>
      <p className="sheet-copy">
        Widget menampilkan misi berikutnya dan jamnya. Di prototipe web ini, keduanya disimulasikan di dalam
        bingkai iPhone.
      </p>
    </>
  );
}
export function Dashboard({ app }: { app: App }) {
  const { profile, tab, setTab, upcoming } = app;
  const [panel, setPanel] = useState<Panel | null>(null);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState<"Semua" | "Aktif" | "Selesai">("Semua");
  const [read, setRead] = useState(false);
  const [editing, setEditing] = useState<Alarm>();
  const [username, setUsername] = useState(profile.name);
  const pending = profile.alarms.filter((a) => !a.done);
  const close = () => setPanel(null);
  function share(text: string) {
    setMessage(text);
    setPanel("report");
  }
  function edit(alarm?: Alarm) {
    setEditing(alarm ?? makeAlarm(crypto.randomUUID?.() ?? `alarm-${app.now}`, "12:00", "makan_siang"));
    setPanel("edit");
  }
  function row(a: Alarm) {
    return <AlarmRow key={a.id} app={app} alarm={a} edit={() => edit(a)} />;
  }
  function none(text: string) {
    return (
      <div className="empty-box ios-card">
        <Emoji name="alarm" size={58} />
        <strong>{text}</strong>
        <button className="link" onClick={() => edit()}>
          Tambah alarm
        </button>
      </div>
    );
  }
  const list = [...pending, ...profile.alarms.filter((a) => a.done)].filter(
    (a) => filter === "Semua" || (filter === "Aktif" ? !a.done && a.enabled : a.done),
  );
  let overlay: ReactNode;
  switch (panel) {
    case "progress":
      overlay = (
        <Sheet heading="Progres Hari Ini" onClose={close}>
          <ProgressDetail app={app} />
          <button
            className="primary"
            onClick={() => {
              close();
              setFilter("Semua");
              setTab("missions");
            }}
          >
            Lihat Semua Misi
          </button>
        </Sheet>
      );
      break;
    case "edit":
      if (editing) overlay = <AlarmEditor app={app} close={close} initial={editing} />;
      break;
    case "report":
      overlay = <CepuSheet app={app} close={close} message={message} />;
      break;
    case "contact":
      overlay = <ContactEditor app={app} close={close} />;
      break;
    case "widget":
      overlay = (
        <Sheet heading="Widget & Dynamic Island" onClose={close}>
          <Widgets app={app} />
        </Sheet>
      );
      break;
    case "name":
      overlay = (
        <Sheet heading="Nama panggilan" onClose={close}>
          <div className="group">
            <label className="row">
              <span>Nama</span>
              <input
                value={username}
                maxLength={18}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Panggil aku…"
              />
            </label>
          </div>
          <button
            className="primary"
            disabled={!username.trim()}
            onClick={() => {
              app.update((p) => ({ ...p, name: username.trim() }));
              close();
            }}
          >
            Simpan
          </button>
        </Sheet>
      );
      break;
    case "inbox":
      overlay = (
        <Sheet heading="Notifikasi" onClose={close}>
          {pending.find((a) => a.enabled) && (
            <>
              <p className="sheet-copy">Misi berikutnya udah antre. Mau coba sekarang?</p>
              {row(pending.find((a) => a.enabled)!)}
            </>
          )}
          <h3 className="log-heading">Kabar dari Emak</h3>
          {profile.events.length ? (
            <LogList events={profile.events} share={share} />
          ) : (
            <div className="empty-box ios-card">
              <Emoji name="sarkas" size={48} />
              <strong>Selamat datang di Paksa-In!</strong>
              <p>Alarm gak bisa disuap. Selesaikan misi dulu, baru bisa tenang.</p>
            </div>
          )}
        </Sheet>
      );
      break;
    case "help":
      overlay = (
        <Sheet heading="Cara Pakai" onClose={close}>
          <h3>1. Pilih level</h3>
          <p className="sheet-copy">
            Ketuk mode di Hari Ini. Lembut punya 3 kesempatan snooze, Sarkas cuma 1, dan Psycho gak bisa
            ditunda.
          </p>
          <h3>2. Coba alarm</h3>
          <p className="sheet-copy">
            Pilih jadwal atau tambah alarm di tab Misi, lalu pilih Simpan & Coba Alarm. Di tampilan semua layar,
            alarm dan kamera mencontohkan level pilihan di layar kedua.
          </p>
          <h3>3. Kasih bukti</h3>
          <p className="sheet-copy">
            Buka kamera dari alarm. Pakai bukti contoh atau izinkan kamera. Coba ganti nasi dengan kopi untuk
            mengetes respons Emak. Simulasi tidak memeriksa isi foto pribadi.
          </p>
          <h3>4. Jangan sampai dicepuin</h3>
          <p className="sheet-copy">
            Saat waktu habis, Mode Cepu membuat draf untuk WhatsApp. Tidak ada uang yang ditarik, foto atau
            pesan yang dikirim otomatis.
          </p>
        </Sheet>
      );
      break;
  }
  return (
    <div className="os-screen dashboard" style={theme(profile.level)}>
      <StatusBar
        time={app.homeTime}
        island={
          upcoming ? (
            <button className="live-island" onClick={() => app.launch(upcoming.alarm)}>
              <Emoji name="marah" size={24} />
              {elapsed(upcoming.seconds)}
            </button>
          ) : undefined
        }
      />
      <div key={tab} className={`dash-scroll tab-${tab}`}>
        {tab === "today" && (
          <>
            <div className="dash-brand">
              <Logo />
              <span>
                <strong>Paksa-In</strong>Emak-AI
              </span>
              <button
                className="bell"
                aria-label="Notifikasi"
                onClick={() => {
                  setRead(true);
                  setPanel("inbox");
                }}
              >
                <Bell size={27} strokeWidth={1.85} />
                {!read && <i />}
              </button>
            </div>
            <Greeting app={app} pending={pending} />
            <ProgressCard app={app} onClick={() => setPanel("progress")} />
            <div className="schedule-heading">
              <h3>Jadwal Hari Ini</h3>
              <button
                onClick={() => {
                  setFilter("Semua");
                  setTab("missions");
                }}
              >
                Lihat Semua
                <ChevronRight size={16} strokeWidth={2.4} />
              </button>
            </div>
            <div className="schedule">
              {pending.length ? pending.slice(0, 3).map(row) : none("Semua misi beres!")}
            </div>
          </>
        )}
        {tab === "missions" && (
          <>
            <h2 className="tab-title">
              Misi
              <button aria-label="Tambah Alarm" onClick={() => edit()}>
                <Plus size={25} strokeWidth={2.6} />
              </button>
            </h2>
            <div className="filters">
              {(["Semua", "Aktif", "Selesai"] as const).map((f) => (
                <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
            <div className="schedule">{list.length ? list.map(row) : none("Belum ada misi di sini.")}</div>
            {Boolean(list.length) && (
              <button className="add-mission link" onClick={() => edit()}>
                <CirclePlus size={20} />
                Tambah Alarm
              </button>
            )}
          </>
        )}
        {tab === "profile" && (
          <Settings
            app={app}
            open={(key) => {
              setUsername(profile.name);
              setPanel(key);
            }}
          />
        )}
        {tab === "consequences" && <Consequences app={app} share={share} />}
      </div>
      <nav className="tab-bar" aria-label="Menu Paksa-In">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            aria-current={tab === id ? "page" : undefined}
            onClick={() => {
              setTab(id as Tab);
              if (id === "missions") setFilter("Semua");
            }}
          >
            <Icon
              size={26}
              strokeWidth={tab === id ? 2.3 : 1.75}
              fill={tab === id && id === "today" ? "currentColor" : "none"}
            />
            {label}
          </button>
        ))}
      </nav>
      {overlay}
      <HomeLine />
    </div>
  );
}

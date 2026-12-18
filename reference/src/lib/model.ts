import { z } from "zod";

export const levels = ["lembut", "sarkas", "psycho"] as const;
export type Level = (typeof levels)[number];

export const personality = {
  lembut: {
    title: "Lembut",
    emoji: "halo",
    color: "#13b987",
    ink: "#00875f",
    tint: "#dcf7ee",
    snoozes: 3,
    description: "Diingetin halus kayak gebetan. Penuh perhatian, bisa snooze 3×.",
    success: "Makasih udah jaga diri. Aku bangga sama kamu!",
    reject: "Buktinya belum kelihatan, sayang. Coba sekali lagi, ya?",
  },
  sarkas: {
    title: "Sarkas",
    emoji: "sarkas",
    color: "#ff8500",
    ink: "#bd5300",
    tint: "#ffeedc",
    snoozes: 1,
    description: "Dijulidin kalau telat. Snooze cuma 1×, itu pun harus ngaku malas.",
    success: "Tuh, bisa kan? Gak perlu nunggu bumi muter dua kali.",
    reject: "Buktinya mana, bestie? Bakat ngelesmu gak masuk hitungan.",
  },
  psycho: {
    title: "Psycho",
    emoji: "psycho",
    color: "#f12842",
    ink: "#d61634",
    tint: "#ffe2e7",
    snoozes: 0,
    description: "Gak ada ampun. Telat 3 menit, foto muka kucel meluncur ke Mama!",
    success: "NAH, GITU DONG! Emak batal lapor, kali ini aja.",
    reject: "BUKTI DULU, BOS! Drama belakangan. Coba lagi!",
  },
} as const;

export const kinds = ["makan_siang", "minum_air", "gerak", "tidur", "obat", "touch_grass", "skincare"] as const;
export type Kind = (typeof kinds)[number];
export const proofs = ["selfie", "photo", "video", "sleep", "barcode", "gps"] as const;
export type Proof = (typeof proofs)[number];
export const proofNames: Record<Proof, string> = {
  selfie: "Selfie + Makanan",
  photo: "Bukti Foto",
  video: "Video 3 Detik",
  sleep: "Cas HP + Lampu Mati",
  barcode: "Scan Barcode",
  gps: "Lokasi GPS",
};
export const tones = ["Alarm Klasik", "Sirene Panik", "Tit Tit Nyebelin", "Lonceng Lembut"] as const;
export type Tone = (typeof tones)[number];

export const activities: Record<
  Kind,
  { label: string; color: string; tint: string; defaultProof: Proof; name: string; object: string }
> = {
  makan_siang: {
    label: "Makan",
    color: "#ff8300",
    tint: "#ffebd6",
    defaultProof: "selfie",
    name: "Makan Siang",
    object: "Wajah dan seporsi nasi ayam",
  },
  minum_air: {
    label: "Minum",
    color: "#168cff",
    tint: "#ddf0ff",
    defaultProof: "video",
    name: "Minum Air",
    object: "Gelas air di dekat mulut",
  },
  gerak: {
    label: "Gerak",
    color: "#36c755",
    tint: "#daf9e0",
    defaultProof: "video",
    name: "Stretching Anti-Udang",
    object: "Gerakan peregangan badan",
  },
  tidur: {
    label: "Tidur",
    color: "#8a56fc",
    tint: "#ede5ff",
    defaultProof: "sleep",
    name: "Tidur Woy!",
    object: "Kamar gelap, HP dicas",
  },
  obat: {
    label: "Obat",
    color: "#f14e78",
    tint: "#ffe0ec",
    defaultProof: "barcode",
    name: "Minum Obat",
    object: "Kode kemasan obat",
  },
  touch_grass: {
    label: "Keluar",
    color: "#0ba88c",
    tint: "#dbf7ef",
    defaultProof: "gps",
    name: "Keluar Rumah",
    object: "Lokasi berhasil diambil",
  },
  skincare: {
    label: "Skincare",
    color: "#ee74b1",
    tint: "#ffe8f3",
    defaultProof: "photo",
    name: "Pakai Skincare",
    object: "Produk perawatan wajah",
  },
};
export const profileSchema = z.object({
  name: z.string().trim().min(1).max(18),
  day: z.string().max(10),
  level: z.enum(levels),
  levelChosen: z.boolean().default(false),
  live: z.boolean(),
  contacts: z
    .array(z.object({ name: z.string().trim().min(1).max(16), phone: z.string().regex(/^\+?\d{7,15}$|^$/) }))
    .min(1)
    .max(3),
  alarms: z
    .array(
      z.object({
        id: z.string().min(1).max(48),
        title: z.string().trim().min(1).max(35),
        time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/),
        kind: z.enum(kinds),
        proof: z.enum(proofs),
        tone: z.enum(tones),
        enabled: z.boolean(),
        done: z.boolean(),
        snoozes: z.number().int().min(0).max(3),
        barcode: z.string().regex(/^[0-9]{4,24}$|^$/),
      }),
    )
    .max(48),
  events: z
    .array(
      z.object({
        type: z.enum(["cepu", "fine", "done", "snooze"]),
        timestamp: z.number(),
        title: z.string().max(35),
        text: z.string().max(240),
      }),
    )
    .max(100),
});
export type Profile = z.infer<typeof profileSchema>;
export type Alarm = Profile["alarms"][number];
export type Contact = Profile["contacts"][number];
export type LogEntry = Profile["events"][number];

export function makeAlarm(id: string, time: string, kind: Kind, done = false, label?: string): Alarm {
  return {
    id,
    time,
    kind,
    done,
    title: label ?? activities[kind].name,
    enabled: true,
    tone: kind === "tidur" ? tones[3] : tones[0],
    snoozes: 0,
    proof: activities[kind].defaultProof,
    barcode: "",
  };
}
export function newProfile(): Profile {
  return {
    name: "Bro",
    day: "",
    level: "sarkas",
    levelChosen: false,
    live: false,
    contacts: [
      { name: "Mama", phone: "" },
      { name: "Pacar", phone: "" },
      { name: "Kontak Darurat", phone: "" },
    ],
    alarms: [
      makeAlarm("breakfast", "07:00", "makan_siang", true, "Sarapan"),
      makeAlarm("water-am", "08:00", "minum_air", true, "Air Pagi"),
      makeAlarm("stretch", "09:00", "gerak", true),
      makeAlarm("water-am2", "10:30", "minum_air", true, "Minum Lagi"),
      makeAlarm("lunch", "12:30", "makan_siang"),
      makeAlarm("water", "14:00", "minum_air"),
      makeAlarm("sleep", "22:00", "tidur"),
    ],
    events: [],
  };
}

export const ringKinds: Kind[] = ["makan_siang", "minum_air", "gerak"];
export function progress(alarms: Alarm[]) {
  const rings = ringKinds.map((kind) => {
    const jobs = alarms.filter((item) => item.kind === kind && (item.enabled || item.done));
    const done = jobs.filter((a) => a.done).length;
    return { kind, done, total: jobs.length, ...activities[kind] };
  });
  const sum = rings.reduce((n, ring) => n + ring.total, 0);
  const done = rings.reduce((n, ring) => n + ring.done, 0);
  return { rings, sum, done, percent: sum ? Math.round((100 * done) / sum) : 0 };
}
export function proofLabel(alarm: Pick<Alarm, "kind" | "proof">) {
  if (alarm.proof === "selfie" && alarm.kind !== "makan_siang") return "Foto Selfie";
  if (alarm.proof === "photo" && alarm.kind === "makan_siang") return "Foto Makanan";
  return proofNames[alarm.proof];
}
export function proofAction(alarm: Alarm) {
  if (alarm.proof === "selfie")
    return alarm.kind === "makan_siang" ? "Foto Selfie + Makanan" : "Ambil Foto Selfie";
  return {
    photo: "Ambil Bukti Foto",
    sleep: "Cek Kamar & Baterai",
    video: "Rekam Video 3 Detik",
    barcode: "Scan Barcode",
    gps: "Bagikan Lokasi",
  }[alarm.proof];
}
export function dateKey(time: Date) {
  return [time.getFullYear(), pad(time.getMonth() + 1), pad(time.getDate())].join("-");
}
export function pad(num: number) {
  return String(num).padStart(2, "0");
}
export function clock(time: Date) {
  return `${pad(time.getHours())}:${pad(time.getMinutes())}`;
}
export function elapsed(seconds: number) {
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}
export function localMinutes(time: string) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
export function whatsappLink(contact: Contact, text: string) {
  const number = contact.phone.replace(/^\+/, "").replace(/^0/, "62");
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
export type Judgment = {
  is_valid: boolean;
  detected_object: string;
  roast_message: string;
  alarm_action: "STOP" | "KEEP_RINGING";
};

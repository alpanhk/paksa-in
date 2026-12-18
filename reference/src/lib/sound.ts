import type { Level, Tone } from "./model";

let context: AudioContext | undefined;
const voices = new Set<OscillatorNode>();

export function haptic(level: Level) {
  try {
    navigator.vibrate?.(level === "lembut" ? 12 : level === "sarkas" ? 45 : [70, 65, 110]);
  } catch {
    /* unsupported */
  }
}
export function stopTone() {
  for (const voice of voices) {
    try {
      voice.stop();
    } catch {
      /* already ended */
    }
  }
  voices.clear();
}
const melodies: Record<Tone, number[]> = {
  "Alarm Klasik": [880, 1174, 880, 1174, 0, 880, 1174, 880, 1174],
  "Sirene Panik": [700, 760, 860, 960, 1060, 980, 860, 760, 700],
  "Tit Tit Nyebelin": [1380, 0, 1380, 0, 1720, 1720, 0, 1720],
  "Lonceng Lembut": [523, 0, 659, 0, 784, 0, 1046],
};
export function playTone(tone: Tone) {
  try {
    if (!window.AudioContext) return false;
    if (!context || context.state === "closed") context = new AudioContext();
    const ctx = context;
    void ctx.resume().catch(() => {});
    stopTone();
    const gentle = tone === "Lonceng Lembut";
    melodies[tone].forEach((pitch, i) => {
      if (!pitch) return;
      const start = ctx.currentTime + 0.14 * i;
      const osc = ctx.createOscillator();
      const envelope = ctx.createGain();
      osc.type = tone === "Sirene Panik" ? "triangle" : "sine";
      osc.frequency.value = pitch;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(gentle ? 0.05 : 0.083, start + 0.016);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + (gentle ? 0.62 : 0.14));
      osc.connect(envelope).connect(ctx.destination);
      voices.add(osc);
      osc.onended = () => {
        voices.delete(osc);
      };
      osc.start(start);
      osc.stop(start + (gentle ? 0.65 : 0.145));
    });
    return true;
  } catch {
    return false;
  }
}

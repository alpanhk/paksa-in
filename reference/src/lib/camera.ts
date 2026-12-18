export type Frame = { image: string; light: number; contrast: number };
export const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Compress locally, discard metadata, and check for a blank or fully obscured lens.
export function captureFrame(source: HTMLVideoElement | HTMLImageElement): Frame {
  const width = source instanceof HTMLVideoElement ? source.videoWidth : source.naturalWidth;
  const height = source instanceof HTMLVideoElement ? source.videoHeight : source.naturalHeight;
  if (!width || !height) throw new Error("Gambar belum siap, coba lagi.");
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1000 / Math.max(width, height));
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Peramban tidak mendukung pengambilan gambar.");
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const image = canvas.toDataURL("image/jpeg", 0.76);
  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let sum = 0,
    square = 0,
    samples = 0;
  for (let i = 0; i < data.length; i += 116) {
    const brightness = (data[i] + data[i + 1] * 2 + data[i + 2]) / 4;
    sum += brightness;
    square += brightness * brightness;
    samples++;
  }
  const light = sum / samples;
  return { image, light, contrast: Math.sqrt(Math.max(0, square / samples - light ** 2)) };
}
export async function loadFrame(file: File) {
  if (file.size > 20_000_000) throw new Error("Foto maksimal 20 MB, ya.");
  const url = URL.createObjectURL(file);
  const photo = new Image();
  try {
    photo.src = url;
    await photo.decode();
    return captureFrame(photo);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function readBarcode(frame: Frame) {
  type BarcodeReader = { detect: (image: HTMLImageElement) => Promise<{ rawValue: string }[]> };
  const Detector = (window as typeof window & { BarcodeDetector?: new () => BarcodeReader }).BarcodeDetector;
  if (!Detector) return null;
  const photo = new Image();
  photo.src = frame.image;
  await photo.decode();
  const found = await new Detector().detect(photo);
  return found[0]?.rawValue;
}
export async function charging() {
  const battery = await (
    navigator as Navigator & { getBattery?: () => Promise<{ charging: boolean }> }
  ).getBattery?.();
  return battery?.charging;
}
export async function locate() {
  if (!navigator.geolocation) throw new Error("GPS tidak tersedia di sini.");
  await new Promise<void>((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      () => resolve(),
      () => reject(new Error("Lokasi belum terbaca. Izinkan akses lokasi atau gunakan contoh.")),
      { timeout: 10000, maximumAge: 30000 },
    );
  });
}

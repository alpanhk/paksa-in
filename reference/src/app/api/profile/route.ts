import { profileSchema } from "@/lib/model";
import { loadProfile, saveProfile } from "@/lib/profiles";

export async function GET() {
  return Response.json(await loadProfile(), { headers: { "Cache-Control": "private, no-store" } });
}

export async function PUT(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  if (Number(request.headers.get("content-length")) > 135_000) return new Response(null, { status: 413 });
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Cek lagi format jadwal dan kontakmu." }, { status: 400 });
  await saveProfile(parsed.data);
  return Response.json({ saved: true });
}

import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { newProfile, profileSchema, type Profile } from "./model";

const cookieName = "paksa-profile";
async function profileId() {
  const value = (await cookies()).get(cookieName)?.value;
  return z.uuid().safeParse(value).data;
}
export async function loadProfile(): Promise<Profile> {
  const id = await profileId();
  if (!id) return newProfile();
  const [row] = await db.select({ data: profiles.data }).from(profiles).where(eq(profiles.id, id)).limit(1);
  return profileSchema.safeParse(row?.data).data ?? newProfile();
}
export async function saveProfile(data: Profile) {
  const existing = await profileId();
  const id = existing ?? randomUUID();
  await db
    .insert(profiles)
    .values({ id, data })
    .onConflictDoUpdate({
      target: profiles.id,
      set: { data, updatedAt: new Date() },
    });
  if (!existing) {
    (await cookies()).set(cookieName, id, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      httpOnly: true,
      sameSite: "lax",
    });
  }
}

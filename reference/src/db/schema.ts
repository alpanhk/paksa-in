import { jsonb, pgTable, timestamp, uuid } from "drizzle-orm/pg-core";
import type { Profile } from "@/lib/model";

// The opaque profile ID lives in an HTTP-only browser cookie. No camera data is persisted.
export const profiles = pgTable("paksa_profiles", {
  id: uuid("id").primaryKey(),
  data: jsonb("data").$type<Profile>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

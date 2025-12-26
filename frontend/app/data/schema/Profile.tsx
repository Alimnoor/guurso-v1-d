// /src/data/schemas/profile.ts
import { z } from "zod";

export const ProfileSchema = z.object({
  id: z.number(),
  profile_picture: z.string().nullable(),
  full_name: z.string(),
  sex: z.string(),
  sex_display: z.string(),
  date_of_birth: z.string(),
  short_bio: z.string().nullable(),
  country: z.number(),
  country_name: z.string(),
  city: z.number(),
  city_name: z.string(),
  location: z.string().nullable(),
  address_hint: z.string().nullable(),
  is_basic_complete: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Profile = z.infer<typeof ProfileSchema>;


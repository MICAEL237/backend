import z from "zod";

export const SchemaSigna = z.object({
  description: z.string().min(4),
  motif: z.string().trim().min(1).optional(),
  categorie: z.string(),
  lieu: z.string().min(1),
  image: z.string("imge absente").optional(),
  media: z.array(z.string()).optional(),
  latitude: z.coerce
    .number("pas de latitude")
    .min(-90, "minimun depasser")
    .max(90, "maximum depasser")
    .optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  user: z.string("pas de user").optional(),
  commune: z.string("pas de commune"),
});

export type TypeSigna = z.infer<typeof SchemaSigna>;

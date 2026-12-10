import z from "zod";

export const VerifyPasswordUpdateOtpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Le code doit contenir 6 chiffres"),
});

export const UpdatePasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Votre mot de passe doit contenir au moins 8 caractères"),
});

export type VerifyPasswordUpdateOtpType = z.infer<
  typeof VerifyPasswordUpdateOtpSchema
>;
export type UpdatePasswordType = z.infer<typeof UpdatePasswordSchema>;

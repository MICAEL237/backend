import { ModelAuth } from "../models/auth.model";
import { LoginType } from "../schemas/login.schema";
import { RegisterType } from "../schemas/register.schema";
import { ExistingUser } from "../utils/existing.user";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import CreateToken from "../utils/auth.token";
import CreateRefreshToken from "../utils/auth.refresh.token";
import sendMail from "../../../providers/resend/send.mail";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import type {
  UpdatePasswordType,
  VerifyPasswordUpdateOtpType,
} from "../schemas/password-update.schema";

export class ServiceAuth {
  static async RequestPasswordUpdateOtp(userId: string, email: string) {
    const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    const otpHash = createHash("sha256")
      .update(code)
      .update(expiresAt.toISOString())
      .digest("hex");

    await ModelAuth.StorePasswordOtp(userId, otpHash, expiresAt);

    const message = `<!DOCTYPE html>
<html lang="fr">
<body style="font-family:Arial,sans-serif;color:#0f172a;">
  <h1>Allô Mairie</h1>
  <p>Votre code de vérification pour modifier votre mot de passe est :</p>
  <p style="font-size:28px;font-weight:bold;letter-spacing:6px;">${code}</p>
  <p>Ce code est valable pendant 5 minutes. Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail.</p>
</body>
</html>`;

    try {
      await sendMail(email, "Code de vérification", message);
    } catch (error) {
      await ModelAuth.ClearPasswordOtp(userId, otpHash);
      throw error;
    }
  }

  static async VerifyPasswordUpdateOtp(
    userId: string,
    data: VerifyPasswordUpdateOtpType,
  ) {
    const otp = await ModelAuth.FindPasswordOtp(userId);
    if (!otp?.otpTpken || !otp.otpExpiresAt || otp.otpVerifiedAt) {
      return false;
    }

    const now = new Date();
    if (otp.otpExpiresAt <= now) {
      await ModelAuth.ClearPasswordOtp(userId, otp.otpTpken);
      return false;
    }

    const expectedHash = Buffer.from(otp.otpTpken, "hex");
    const receivedHash = createHash("sha256")
      .update(data.code)
      .update(otp.otpExpiresAt.toISOString())
      .digest();
    const matches =
      expectedHash.length === receivedHash.length &&
      timingSafeEqual(expectedHash, receivedHash);

    if (!matches) {
      const attempt = await ModelAuth.IncrementPasswordOtpAttempts(
        userId,
        otp.otpTpken,
        now,
      );
      if (attempt.count > 0) {
        const latestOtp = await ModelAuth.FindPasswordOtp(userId);
        if (latestOtp && latestOtp.otpAttempts >= 3) {
          await ModelAuth.ClearPasswordOtp(userId, otp.otpTpken);
        }
      }
      return false;
    }

    const verified = await ModelAuth.MarkPasswordOtpVerified(
      userId,
      otp.otpTpken,
      otp.otpAttempts,
      now,
    );
    return verified.count === 1;
  }

  static async UpdatePassword(
    userId: string,
    data: UpdatePasswordType,
  ) {
    const passwordHash = await bcrypt.hash(data.password, 12);
    const updated = await ModelAuth.UpdatePasswordWithVerifiedOtp(
      userId,
      passwordHash,
      new Date(),
    );
    return updated.count === 1;
  }

  static async CleanupExpiredPasswordOtps() {
    return ModelAuth.ClearExpiredPasswordOtps(new Date());
  }

  static async EnforceExistingAbuseThresholds() {
    const users = await ModelAuth.DeactivateUsersAtRejectionThreshold();

    for (const user of users) {
      const message = `<!DOCTYPE html>
<html lang="fr">
<body style="font-family:Arial,sans-serif;color:#0f172a;">
  <h1>Allô Mairie</h1>
  <p>Bonjour,</p>
  <p>Votre compte a été désactivé après l’enregistrement de 15 signalements rejetés.</p>
  <p>Ce nombre atteint le seuil prévu pour les signalements abusifs par le règlement.</p>
  <p>Si vous pensez qu’il s’agit d’une erreur, veuillez contacter le support de votre mairie.</p>
</body>
</html>`;

      await sendMail(user.email, "Désactivation de votre compte", message);
    }

    const warningEmails = await ModelAuth.RecordWarningsForUsersAtDailyThreshold();
    for (const email of warningEmails) {
      const message = `<!DOCTYPE html>
<html lang="fr">
<body style="font-family:Arial,sans-serif;color:#0f172a;">
  <h1>Allô Mairie</h1>
  <p>Bonjour,</p>
  <p>Au moins cinq de vos signalements ont été rejetés aujourd’hui.</p>
  <p>Avant d’envoyer un nouveau signalement, vérifiez qu’il décrit un problème réel, complet et relevant de votre commune.</p>
  <p>La répétition de signalements rejetés peut entraîner la désactivation de votre compte.</p>
</body>
</html>`;

      await sendMail(
        email,
        "Information de prévention concernant vos signalements",
        message,
      );
    }
  }

  static async create(data: RegisterType) {
    const user = await ExistingUser(data.email);
    if (user) {
      return user;
    }

    const Hashpassword = await bcrypt.hash(data.password, 12);
    await ModelAuth.createUser({
      first_name: data.first_name,
      last_name: data.last_name,
      password: Hashpassword,
      communeId: data.communeId,
      email: data.email,
      tel: data.tel,
    });
    return null;
  }

  static async Login(data: LoginType) {
    const user = await ExistingUser(data.email);
    const password = await ModelAuth.selctPasword(data.email);
    if (!password?.password || !user?.isActive) return;

    const passwordMatches = await bcrypt.compare(
      data.password,
      password.password,
    );
    if (!passwordMatches) {
      return;
    }

    const token = await CreateToken(user);
    const Refreshtoken = await CreateRefreshToken(user);
    return { token, Refreshtoken };
  }

  static async RefreshAccessToken(refreshToken: string) {
    const secret = process.env.SECRET_REFRESH_JWT;
    if (!secret) {
      throw new Error("Configuration du jeton de renouvellement manquante");
    }

    let payload: jwt.JwtPayload;
    try {
      const decoded = jwt.verify(refreshToken, secret);
      if (
        typeof decoded === "string" ||
        typeof decoded.id !== "string" ||
        decoded.tokenType !== "refresh" ||
        typeof decoded.exp !== "number"
      ) {
        return null;
      }
      payload = decoded;
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        return null;
      }
      throw error;
    }

    const user = await ModelAuth.FindUserForTokenRefresh(payload.id);
    if (!user || !user.isActive) {
      return null;
    }

    return CreateToken(user);
  }

  static async UpdateRole(email: string, role: string) {
    const update = await ModelAuth.UpdateRole(email, role);

      const message = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Allô Mairie</title>
</head>

<body style="margin:0; padding:20px; background:#f1f5f9; font-family:Arial,sans-serif;">

  <div style="max-width:550px; margin:30px auto; background:#ffffff;
              border-radius:14px; overflow:hidden;
              border:1px solid #e2e8f0;">

    <div style="background:#15803d; padding:25px; text-align:center;">
      <h1 style="color:white; margin:0; font-size:24px;">
        Allô Mairie
      </h1>
     
    </div>

    <div style="padding:30px 25px; color:#0f172a;">

      <h2 style="font-size:21px; margin-top:0;">
        Bonjour ${update?.first_name} ${update?.last_name},
      </h2>

      <p style="font-size:15px; line-height:1.7; color:#475569;">
        Nous avons le plaisir de vous informer que vous avez été nommé(e) : 
      </p>

      <div style="background:#f0fdf4; border-left:4px solid #15803d;
                  padding:18px; border-radius:6px; margin:25px 0;">

        <p style="margin:0; color:#166534; font-size:12px;
                  text-transform:uppercase; font-weight:bold;">
          Votre nouvelle fonction
        </p>

        <h2 style="margin:8px 0 0; color:#15803d; font-size:22px;">
          ${role}
        </h2>

      </div>

      <p style="font-size:15px; line-height:1.7; color:#475569;">
        Cette nomination a été effectuée par votre maire,
      </p>

      <p style="font-size:15px; line-height:1.7; color:#475569;">
        Nous vous souhaitons plein succès dans l'exercice de vos nouvelles fonctions.
      </p>

    </div>

    <div style="background:#0f172a; padding:20px; text-align:center;">

      <p style="color:#ffffff; font-size:14px; font-weight:bold; margin:0;">
        Allô Mairie
      </p>

      

      <p style="color:#64748b; font-size:11px; margin:15px 0 0;">
        © 2026 Allô Mairie. Tous droits réservés.
      </p>

    </div>

  </div>

</body>
</html>`;

      if (update) {
        await sendMail(email, "Nomination", message);
      }
      return update;
  }
}

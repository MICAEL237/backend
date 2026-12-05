import { ModelAuth } from "../models/auth.model";
import { LoginType } from "../schemas/login.schema";
import { RegisterType } from "../schemas/register.schema";
import { ExistingUser } from "../utils/existing.user";
import bcrypt from "bcrypt";
import CreateToken from "../utils/auth.token";
import CreateRefreshToken from "../utils/auth.refresh.token";
import sendMail from "../../../providers/resend/send.mail";

export class ServiceAuth {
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

      try {
        await sendMail(user.email, "Désactivation de votre compte", message);
      } catch (error) {
        console.error("ServiceAuth.EnforceExistingAbuseThresholds", error);
      }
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

      try {
        await sendMail(
          email,
          "Information de prévention concernant vos signalements",
          message,
        );
      } catch (error) {
        console.error("ServiceAuth.EnforceExistingAbuseThresholds warning", error);
      }
    }
  }

  static async create(data: RegisterType) {
    const user = await ExistingUser(data.email);
    // const usertoken = crypto.randomBytes(192).toString("hex")
    console.log(user);

    try {
      if (!user) {
        const Hashpassword = await bcrypt.hash(data.password, 12);

        const createData = {
          first_name: data.first_name,
          last_name: data.last_name,
          password: Hashpassword,
          communeId: data.communeId,
          email: data.email,
          tel: data.tel,
        };
        const create = await ModelAuth.createUser(createData);
        console.log(create);
      }
    } catch (error) {
      console.log("createUserService", error);
    }
    return user;
  }

  static async Login(data: LoginType) {
    try {
      const user = await ExistingUser(data.email);
      const password = await ModelAuth.selctPasword(data.email);
      if (!password?.password || !user?.isActive) return;

      if (user) {
        const VerifyPassword = await bcrypt.compare(
          data.password,
          password?.password,
        );
        if (VerifyPassword === true) {
          const token = await CreateToken(user);
          const Refreshtoken = await CreateRefreshToken(user);
          return { token, Refreshtoken };
        }

        console.log("login");
      }
    } catch (error) {
      console.log("login", error);
    }
  }

  static async UpdatePassword(data: LoginType) {
    const user = await ExistingUser(data.email);
    if (user) {
      try {
        const pasword = await bcrypt.hash(data.password, 12);
        const update = await ModelAuth.UpdatePassword(data.email, pasword);
        return update;
      } catch (error) {
        console.log("updatepassword", error);
      }
    }
  }

  static async UpdateRole(email: string, role: string) {
    try {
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
        sendMail(email, "Nomination", message);
      }
      return update;
    } catch (error) {
      console.log("updatepassword", error);
    }
  }
}

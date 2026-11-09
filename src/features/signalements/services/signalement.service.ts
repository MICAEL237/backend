import sendMail from "../../../providers/resend/send.mail";
import { ModelAuth } from "../../auth/models/auth.model";
import { ModelSignalemment } from "../models/models.signalement";
// import { TypeSigna } from "../schemas/schema.signalemment";

export class ServiceSignalemment {
  static async UpdateStatus(Id: string, status: string) {
    const liste = ["reçus", "en_cours", "rejetter", "resolus"];

    if (liste.includes(status)) {
      const update = await ModelSignalemment.UpdateStatus(Id, status);
      if (update) {
        const users = await ModelAuth.list();
        console.log(users);
        if (users) {
          for (const user of users) {
            console.log("user", user);
            console.log("mail", user.email);
            const message = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Allô Mairie - Nouvelle action</title>
</head>

<body style="margin:0; padding:20px; background:#f1f5f9; font-family:Arial,sans-serif;">

  <div style="max-width:550px; margin:30px auto; background:#ffffff;
              border-radius:14px; overflow:hidden;
              border:1px solid #e2e8f0;">

    <!-- HEADER -->
    <div style="background:#15803d; padding:25px; text-align:center;">
      <h1 style="color:white; margin:0; font-size:24px;">
        Allô Mairie
      </h1>

      <p style="color:#dcfce7; margin:8px 0 0; font-size:13px;">
        Info Citoyenne
      </p>
    </div>

    <!-- CONTENT -->
    <div style="padding:30px 25px; color:#0f172a;">

      <h2 style="font-size:21px; margin-top:0;">
        Hello ${user.first_name} ${user.last_name} !
      </h2>

      <p style="font-size:15px; line-height:1.7; color:#475569;">
        Une nouvelle action vient d'être menée par une commune.
      </p>

      <!-- NOTIFICATION CARD -->
      <div style="background:#f0fdf4;
                  border-left:4px solid #15803d;
                  padding:18px;
                  border-radius:6px;
                  margin:25px 0;">

        <p style="margin:0; color:#166534;
                  font-size:15px; line-height:1.7;">
          Consultez votre application <strong>Allô Mairie</strong>
          pour suivre l'évolution des différents signalements
          et rester informé des actions entreprises.
        </p>

      </div>

      <p style="font-size:15px; line-height:1.7; color:#475569;">
        Ensemble, contribuons à améliorer notre cadre de vie !
      </p>

    </div>

    <!-- FOOTER -->
    <div style="background:#0f172a; padding:20px; text-align:center;">

      <p style="color:#ffffff; font-size:14px;
                font-weight:bold; margin:0;">
        Allô Mairie
      </p>

      <p style="color:#94a3b8; font-size:12px; margin:7px 0 0;">
        Connexion Citoyenne • Service Citoyen
      </p>

      <p style="color:#15803d; font-size:12px;
                font-weight:bold; margin:12px 0 0;">
        Agissons ensemble pour nos communes.
      </p>

      <p style="color:#64748b; font-size:11px; margin:15px 0 0;">
        © 2026 Allô Mairie. Tous droits réservés.
      </p>

    </div>

  </div>

</body>
</html>`;

            sendMail(user.email, "Allo Mairie Action", message);
          }
        }
      }
      return update;
    }

    console.log("echec");
  }
}

import sendMail from "../../../providers/resend/send.mail";
import { ModelAuth } from "../../auth/models/auth.model";
import { ModelAssignation } from "../models/assigner.sign";
import { assignerType } from "../schemas/assigner.schema";
import {
  paginationMetadata,
  type PaginationParams,
} from "../../../config/pagination";

export class ServiceAssignation {
  static async ReadByAgent(userId: string, pagination: PaginationParams) {
    const result = await ModelAssignation.ReadByAgent(userId, pagination);

    return {
      data: result.data.map(({ signalement, creer_le, createdBy }) => ({
        ...signalement,
        affecteLe: creer_le,
        affectePar: createdBy,
      })),
      total: result.total,
    };
  }

  static async ReadAgentsByCommune(
    communeId: string,
    pagination: PaginationParams,
  ) {
    const commune = await ModelAssignation.ReadAgentsByCommune(
      communeId,
      pagination,
    );

    if (!commune) {
      return null;
    }

    return {
      id: commune.id,
      nom: commune.nom,
      agents: commune.agents.map(({ assignation, totalSignalements, ...agent }) => ({
        ...agent,
        signalements: assignation.map(({ signalement, creer_le, createdBy }) => ({
          ...signalement,
          affecteLe: creer_le,
          affectePar: createdBy,
        })),
        signalementsPagination: paginationMetadata(
          pagination,
          totalSignalements,
        ),
      })),
      pagination: paginationMetadata(pagination, commune.totalAgents),
    };
  }

  static async Create(data: assignerType) {
    const create = await ModelAssignation.Create(data);
    const user = await ModelAuth.User(create.userId);
    if (user?.role === "agent_municipale") {
        const message = `<!DOCTYPE html>
            <html lang="fr">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>Allô Mairie - Nouvelle assignation</title>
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
              Connexion Citoyenne
            </p>
          </div>

          <!-- CONTENT -->
          <div style="padding:30px 25px; color:#0f172a;">

            <h2 style="font-size:21px; margin-top:0;">
              Hello ${user.first_name} ${user.last_name} !
            </h2>

            <p style="font-size:15px; line-height:1.7; color:#475569;">
              Vous avez été désigné(e) par votre mairie pour assurer le suivi d'un nouveau signalement.
            </p>

            <!-- NOTIFICATION CARD -->
            <div style="background:#f0fdf4;
                        border-left:4px solid #15803d;
                        padding:18px;
                        border-radius:6px;
                        margin:25px 0;">

              <p style="margin:0; color:#166534;
                        font-size:15px; line-height:1.7;">
                Veuillez consulter les détails de cette assignation
                dans votre espace <strong>Allô Mairie</strong>
                afin de prendre connaissance du signalement et d'en assurer le suivi.
              </p>

            </div>

            <p style="font-size:15px; line-height:1.7; color:#475569;">
              Votre engagement contribue à améliorer le cadre de vie de votre commune !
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

      await sendMail(user.email, "Allo Mairie Action", message);
      return create;
    }

    await ModelAssignation.Delete(create.userId, create.signalementId);
    return undefined;
  }
}

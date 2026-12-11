import dotenv from 'dotenv'
import prisma from './config/prisma'
import app from './app'
import { ServiceAuth } from './features/auth/services/auth.service'
dotenv.config()


const PORT = process.env.PORT || 5500



const start = async () => {
  await prisma.$connect();
  await ServiceAuth.CleanupExpiredPasswordOtps();
  const otpCleanupInterval = setInterval(() => {
    void ServiceAuth.CleanupExpiredPasswordOtps().catch((error: unknown) => {
      console.error("Échec du nettoyage des codes OTP expirés", error);
    });
  }, 60 * 1000);
  otpCleanupInterval.unref();
  app.listen(PORT, () => {
    // console.log(`Votre applicatiion a demarrer au http://localhost:${PORT}`)
    void ServiceAuth.EnforceExistingAbuseThresholds();
  });
}

void start();


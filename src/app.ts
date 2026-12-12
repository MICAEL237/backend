import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import path from 'node:path'
import cookiParser from 'cookie-parser'
import AuthRoute from './features/auth/router/auth.route'
import commeRouter from './features/communes/routers/router.commune'
import { VerifyRoleadmin, VerrifyUser } from './features/middlewares/auth-middleware'
import UserRoute from './features/auth/router/user.route'
import signRouter from './features/signalements/routers/router.signalement'
import { UPLOADS_DIR } from './config/multers/multer.config'
import { loginRateLimit } from './config/login-rate-limit'
import categorieRouter from './features/categories/routers/router.cat'
import adminRouter from './features/admin/routers/admin.router'
import assignationRoute, { assignationAgentRoute } from './features/assignation/routers/assigner.route'
import voteRouter from './features/votes/routers/vote.route'
import publicUserRouter from './features/auth/router/public.user.route'

dotenv.config()

const configuredFrontendOrigin = process.env.CORS_ORIGIN?.trim()
if (!configuredFrontendOrigin) {
    throw new Error("CORS_ORIGIN doit contenir l'origine exacte du frontend")
}

const frontendOriginUrl = new URL(configuredFrontendOrigin)
if (
    !["http:", "https:"].includes(frontendOriginUrl.protocol) ||
    frontendOriginUrl.pathname !== "/" ||
    frontendOriginUrl.search ||
    frontendOriginUrl.hash
) {
    throw new Error("CORS_ORIGIN doit être une origine HTTP(S) sans chemin")
}


const app = express() 


app.set("trust proxy", 1);

app.use(helmet())
app.use(cors({
    origin: configuredFrontendOrigin,
    credentials:true
}))
app.use('/api/v1/auth/login', loginRateLimit)
app.use(express.json())

app.use(
    "/uploads",
    helmet.crossOriginResourcePolicy({ policy: "cross-origin" }),
    express.static(UPLOADS_DIR),
);

app.use(cookiParser())

app.use("/api-docs", express.static(path.join(__dirname, "..", "docs")));



app.use('/api/v1/auth', AuthRoute)
app.use('/api/v1/cat', categorieRouter)
app.use('/api/v1/commune', commeRouter)
app.use('/api/v1/sign', signRouter)


app.use('/api/v1/votes', voteRouter)
app.use('/api/v1/users', publicUserRouter)
app.use(VerrifyUser)
app.use('/api/v1/users', UserRoute)
app.use('/api/v1/assigner', assignationAgentRoute)


app.use(VerifyRoleadmin)
app.use('/api/v1/admin', adminRouter)
app.use('/api/v1/assigner', assignationRoute)

app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (res.headersSent) {
        res.end();
        return;
    }

    return res.status(500).json({
        success: false,
        message: "Erreur interne du serveur",
    });
});



export default app
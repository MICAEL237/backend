import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import path from 'node:path'
import cookiParser from 'cookie-parser'
import AuthRoute from './features/auth/router/auth.route'
import commeRouter from './features/communes/routers/router.commune'
import { VerifyRoleadmin, VerrifyUser } from './features/middlewares/auth-middleware'
import UserRoute from './features/auth/router/user.route'
import signRouter from './features/signalements/routers/router.signalement'
import { UPLOADS_DIR } from './config/multers/multer.config'
import categorieRouter from './features/categories/routers/router.cat'
import adminRouter from './features/admin/routers/admin.router'
import assignationRoute from './features/assignation/routers/assigner.route'
import voteRouter from './features/votes/routers/vote.route'
import publicUserRouter from './features/auth/router/public.user.route'

dotenv.config()

const origin_port = process.env.CORS_ORIGIN
console.log(origin_port)



const app = express() 

app.use(express.json())
app.use(cors({
    origin: origin_port,
    credentials:true
}))

app.use("/uploads", express.static(UPLOADS_DIR));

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


app.use(VerifyRoleadmin)
app.use('/api/v1/admin', adminRouter)
app.use('/api/v1/assigner', assignationRoute)





export default app
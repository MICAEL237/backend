import dotenv from "dotenv";
import { Resend } from "resend";

dotenv.config();

const sendMail = async (email: string, subject: string, message: string) => {
  const MAIL_FROM = "Allo Mairie <resend@leleblaise.com>";

  const KEY = process.env.RESEND_API_KEY;
  const resend = new Resend(KEY);

  const { data, error } = await resend.emails.send({
    from: MAIL_FROM,
    to: email,
    subject: subject,
    html: message,
  });

  if (error) {
    return console.error(error);
  }

  console.log({ data });
};

export default sendMail;

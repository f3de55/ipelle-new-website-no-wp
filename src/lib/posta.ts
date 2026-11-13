import nodemailer, { type Transporter } from 'nodemailer';
import { MAIL_DESTINATARIO, MAIL_MITTENTE, SMTP_HOST, SMTP_PASSWORD, SMTP_PORT, SMTP_SICURO, SMTP_USER } from 'astro:env/server';

let trasporto: Transporter | undefined;

export const postaConfigurata = () => Boolean(SMTP_HOST && SMTP_USER && SMTP_PASSWORD);

export async function inviaPosta(messaggio: { oggetto: string; testo: string; rispondiA: string }) {
  trasporto ??= nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SICURO,
    auth: { user: SMTP_USER, pass: SMTP_PASSWORD },
  });
  await trasporto.sendMail({
    from: MAIL_MITTENTE ?? SMTP_USER,
    to: MAIL_DESTINATARIO,
    replyTo: messaggio.rispondiA,
    subject: messaggio.oggetto,
    text: messaggio.testo,
  });
}

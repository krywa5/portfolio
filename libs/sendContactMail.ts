import { ContactFormValues } from "@/shared/forms/ContactFormValues";
import nodemailer from "nodemailer";

export const sendContactMail = async (data: ContactFormValues) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.NODEMAILER_EMAIL,
      pass: process.env.NODEMAILER_PW,
    },
  });

  const mailOptions = {
    from: process.env.NODEMAILER_EMAIL,
    replyTo: data.email,
    to: process.env.NODEMAILER_EMAIL,
    subject: `Portfolio Contact: ${data.firstName} ${data.lastName}`,
    text: `
Nowa wiadomość z formularza kontaktowego Portfolio!

Imię: ${data.firstName}
Nazwisko: ${data.lastName}
Email: ${data.email}
Telefon: ${data.phone || "-"}
Temat: ${data.service || "-"}

Wiadomość:
${data.message}
`.trim(),
  };

  await transporter.sendMail(mailOptions);
};

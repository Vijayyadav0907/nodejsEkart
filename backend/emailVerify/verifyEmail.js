import nodemailer from "nodemailer";
import "dotenv/config";

const verifyMail = async (token, email) => {
  const mailUser = process.env.MAIL_USER?.trim();
  const mailPass = process.env.MAIL_PASS?.trim();

  if (!mailUser || !mailPass) {
    throw new Error("MAIL_USER and MAIL_PASS must be configured to send verification emails");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: mailUser,
      pass: mailPass.replace(/\s/g, ""),
    },
  });

  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
  const verificationUrl = `${frontendUrl}/verify/${encodeURIComponent(token)}`;
  const mailConfig = {
    from: mailUser,
    to: email,
    subject: "Email Verification",
    text: `Please verify your email by visiting: ${verificationUrl}`,
    html: `<p>Please click the link below to verify your email:</p><a href="${verificationUrl}">Verify Email</a>`,
  };

  return transporter.sendMail(mailConfig);
}

export default verifyMail;


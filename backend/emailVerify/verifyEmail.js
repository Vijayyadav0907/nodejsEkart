import nodemailer from "nodemailer";
import "dotenv/config";


  const verifyMail = async (token, email) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
        }
    });

    const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
    const verificationUrl = `${frontendUrl}/verify/${encodeURIComponent(token)}`;
    const mailConfig = {
        from: process.env.MAIL_USER,
        to: email,
        subject: "Email Verification",
        text: `Please verify your email by visiting: ${verificationUrl}`,
        html: `<p>Please click the link below to verify your email:</p><a href="${verificationUrl}">Verify Email</a>`
    };

    return transporter.sendMail(mailConfig , (error, info) =>{
        if(error){
            console.log(error);
        }
        else{
            console.log("Email sent: " + info.response);
        }
    });
}

export default verifyMail;








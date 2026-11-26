import nodemailer from "nodemailer";
import "dotenv/config";


  const sendOtpMail = async (otp, email) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS
        }
    });

    const mailConfig = {
        from: process.env.MAIL_USER,
        to: email,
        subject: "Password Reset OTP",
        html:`<p>Use the following OTP to reset your password:<b>${otp}</b></p>`
    };

    return transporter.sendMail(mailConfig , (error, info) =>{
        if(error){
            console.log(error);
        }
        else{
            console.log("otp sent successfully: " + info.response);
        }
    });
}

export default sendOtpMail;








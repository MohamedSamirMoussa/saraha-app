import nodemailer from "nodemailer";

export const sendEmail = ({ to, subject, html }) => {
  const transporter = nodemailer.createTransport({
    host: process.env.HOST,
    port: process.env.OTP_PORT,
    secure: true,
    service: "gmail",
    auth: {
      user: process.env.USER,
      pass: process.env.PASS,
    },
  });

  const main = async () => {
    const info = await transporter.sendMail({
      from: `Saraha App <${process.env.USER}>`,
      to,
      subject,
      html,
    });
  };
  main().catch((err) => {
    console.log(`Error from send email OTP => ${err}`);
  });
};

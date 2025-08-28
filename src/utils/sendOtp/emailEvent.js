import { EventEmitter } from "events";
import { sendEmail } from "./sendEmail.js";
import { template } from "./template.js";
import { customAlphabet } from "nanoid";
export const emailEmitter = new EventEmitter();

export const otpTypes = {
  email: "email",
  password: "password",
};

Object.freeze(otpTypes);

export const createOtp = () => {
  const otp = customAlphabet("0123456789ABCDEF", 6);

  return otp;
};
emailEmitter.on("confirmEmail", async ({ email, otp, name }) => {
  const subject = "Confirm Email";
  const html = template(otp, name, subject);

  await sendEmail({
    to: email,
    subject,
    html,
  });
});

emailEmitter.on("resendCode", async ({ email, otp, name }) => {
  let subject;
  if (otpTypes.email) {
    subject = "Resend Code to Confirm Email";
  }
  if (otpTypes.password) {
    subject = "Reset Password";
  }

  const html = template(otp, name, subject);

  await sendEmail({
    to: email,
    subject,
    html,
  });
});

emailEmitter.on("forgetPassword", async ({ email, otp, name }) => {
  const subject = "Forget Password";
  const html = template(otp, name, subject);

  await sendEmail({
    to: email,
    subject,
    html,
  });
});

import { Router } from "express";
import * as authServices from "./authModule.services.js";
import { dataTypes, verifyAuth } from "../../middleware/auth.middleware.js";
import { validation } from "../../middleware/validation.middleware.js";
import {
  confirmEmailSchema,
  forgetPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  signupSchema,
} from "./auth.validation.js";

export const authRouter = Router({
  strict: true,
  caseSensitive: true,
});

authRouter.post("/signup", validation(signupSchema), authServices.signup);
authRouter.post("/signin", validation(loginSchema), authServices.signin);
authRouter.post("/social-login", authServices.socialLogin);
authRouter.post(
  "/confirm-email",
  validation(confirmEmailSchema),
  authServices.confirmEmail
);
authRouter.post(
  "/forget-password",
  validation(forgetPasswordSchema),
  authServices.forgetPass
);
authRouter.patch(
  "/update-password",
  validation(resetPasswordSchema),
  authServices.updatePass
);
authRouter.post("/resend-code", authServices.resendCode);
authRouter.post("/refresh-token", authServices.refreshToken);
authRouter.delete("/logout", verifyAuth(dataTypes.access), authServices.logout);

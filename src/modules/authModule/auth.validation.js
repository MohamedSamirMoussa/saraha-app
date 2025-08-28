import joi from "joi";
import { generalValidation } from "../../middleware/validation.middleware.js";

export const loginSchema = {
  body: joi.object({
   email : generalValidation.email.required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
      "string.empty": "Email cannot be empty",
    }),
    password: generalValidation.password.required().messages({
      "string.min": "Password must be at least 6 characters long",
      "any.required": "Password is required",
      "string.empty": "Password cannot be empty",
    }),
  }),
};


export const signupSchema = {
  body: joi.object({
    userName: generalValidation.userName.required().messages({
      "string.min": "Username must be at least 3 characters long",
      "string.max": "Username must be at most 30 characters long",
      "any.required": "Username is required",
      "string.empty": "Username cannot be empty",
    }),
    email: generalValidation.email.required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
      "string.empty": "Email cannot be empty",
    }),
    password: generalValidation.password.required().messages({
      "string.min": "Password must be at least 6 characters long",
      "string.pattern.base": "Password must contain only letters, numbers, and end with special characters",
      "any.required": "Password is required",
      "string.empty": "Password cannot be empty",
    }),
    confirmPassword: generalValidation.confirmPassword.required().messages({
      "any.only": "Passwords do not match",
      "any.required": "Confirm Password is required",
      "string.empty": "Confirm Password cannot be empty",
    }),
    phone: generalValidation.phone.messages({
      "string.pattern.base": "Please enter a valid Egyptian phone number",
    }),
  })
}


export const confirmEmailSchema = {
  body: joi.object({
    email: generalValidation.email.required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
      "string.empty": "Email cannot be empty",
    }),
    otp: generalValidation.otp.required().messages({
      "string.length": "OTP must be 6 characters long",
      "any.required": "OTP is required",
      "string.empty": "OTP cannot be empty",
    }),
  }),
}

export const forgetPasswordSchema = {
  body: joi.object({
    email: generalValidation.email.required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
      "string.empty": "Email cannot be empty",
    }),
  }),
}

export const resetPasswordSchema = {
   body: joi.object({
    email: generalValidation.email.required().messages({
      "string.email": "Invalid email format",
      "any.required": "Email is required",
      "string.empty": "Email cannot be empty",
    }),
    otp: generalValidation.otp.required().messages({
      "string.length": "OTP must be 6 characters long",
      "any.required": "OTP is required",
      "string.empty": "OTP cannot be empty",
    }),
    newPassword: generalValidation.password.required().messages({
      "string.min": "Password must be at least 6 characters long",
      "string.pattern.base": "Password must contain only letters, numbers, and end with special characters",
      "any.required": "Password is required",
      "string.empty": "Password cannot be empty",
    }),
   })
}
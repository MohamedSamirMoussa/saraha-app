import joi from "joi";

export const validation = (schema) => {
  return (req, res, next) => {
    const data = schema.body.validate(req.body, { abortEarly: false });
    if (data.error) {
      return next(new Error(data.error, { cause: 400 }));
    } else {
      return next();
    }
  };
};

export const generalValidation = {
  userName: joi.string().min(3).max(30),
  email: joi.string().email(),
  password: joi
    .string()
    .pattern(/^[A-Za-z0-9][A-Za-z0-9!@#$%^&*]{4,16}[!@#$%^&*]$/),
  confirmPassword: joi.any().valid(joi.ref("password")),
  phone: joi.string().pattern(/^01(0|1|2|5)[0-9]{8}$/),
  otp : joi.string().length(6)
};

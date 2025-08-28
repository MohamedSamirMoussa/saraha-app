import jwt from "jsonwebtoken";
import {
  create,
  deleteMany,
  find,
  findById,
  findOne,
  findOneAndDelete,
} from "../../DB/DBservices/DBservices.js";
import { authModel } from "../../models/authModel/auth.model.js";
import { success } from "../../utils/successHandler/success.js";
import {
  decoded,
  dataTypes,
  Providers,
} from "../../middleware/auth.middleware.js";
import { customAlphabet } from "nanoid";
import {
  createOtp,
  emailEmitter,
  otpTypes,
} from "../../utils/sendOtp/emailEvent.js";
import { sessionScheme } from "../../models/authModel/sessionAuth.js";
import {
  ConfirmedEmail,
  EmailAlreadyExistError,
  InvalidOtp,
  MathRemainingTime,
  NotConfirmedEmail,
  OtpExpired,
  UserNotFoundError,
} from "../../utils/Errors/Errors.js";
import { compare } from "../../utils/hashingandencryption/hashed.js";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client();

export const signup = async (req, res, next) => {
  try {
    const { userName, email, password, confirmPassword, phone } = req.body;

    if (password !== confirmPassword)
      return next(new Error("Passwords don't matches", { cause: 409 }));

    const isExistEmail = await findOne(authModel, { email });

    if (isExistEmail) return next(new EmailAlreadyExistError());
    const generate = createOtp();
    const otp = generate();
    const user = await create(authModel, {
      userName,
      email,
      password,
      confirmPassword,
      Confirmed: false,
      phone,
      emailOtp: {
        otp: otp,
        expiredAt: Date.now() + 1 * 60 * 1000, //expired after 1 min
      },
    });

    if (!user) {
      return next(new UserNotFoundError());
    }


    emailEmitter.emit("confirmEmail", {
      email: user.email,
      otp,
      name: user.userName,
    });

   return success({ res, status: 201 });
  } catch (error) {
    return next(error);
  }
};

export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await findOne(authModel, { email });
    if (!user) return next(new UserNotFoundError());
    const hashedPassword = await user.comparePass(password);
    if (!user.email || !hashedPassword)
      return next(new Error("Invalid email or password", { cause: 401 }));
    if (!user.Confirmed) return next(new NotConfirmedEmail());
    if (!user.isActive) return next(new Error("User Deleted", { cause: 409 }));
    // if user already , logged in
    const activeSession = await findOne(sessionScheme, { userId: user._id });
    if (activeSession)
      return next(
        new Error("User already signed in on another device", { cause: 409 })
      );

    const payload = {
      id: user._id,
    };

    const accessToken = jwt.sign(payload, process.env.ACCESS_TOKEN, {
      expiresIn: "1h",
    });
    const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN, {
      expiresIn: "7d",
    });

    await create(sessionScheme, {
      userId: user._id,
      token: accessToken,
      isLogin: true,
      currentToken: accessToken,
    });

    success({
      res,
      data: { accessToken, refreshToken },
      message: "Signin successfully",
      status: 202,
    });
  } catch (error) {
    return next(error);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const { authorization } = req.headers;
    const user = await decoded({
      tokenType: dataTypes.refresh,
      token: authorization,
      next,
    });

    if (!user) {
      return next(new UserNotFoundError());
    }

    const payload = {
      id: user._id,
    };
    const session = await findOne(sessionScheme, { userId: payload.id });
    if (!session) return next(new UserNotFoundError());
    let currentToken = session.currentToken;
    const newToken = jwt.sign(payload, process.env.ACCESS_TOKEN, {
      expiresIn: "1h",
    });
    if (session?.isLogin) {
      currentToken = newToken;
      await session.save();
    }
    success({ res, data: { newToken }, status: 201 });
  } catch (error) {
    return next(error);
  }
};

export const confirmEmail = async (req, res, next) => {
  try {
    const { otp, email } = req.body;
    if (!email || !otp) {
      return next(new Error("Email or OTP are required", { cause: 400 }));
    }
    const user = await findOne(authModel, { email });
    if (!user) return next(new UserNotFoundError());

    let { expiredAt, otpBan } = user.emailOtp;

    if (user.Confirmed) return next(new ConfirmedEmail());

    // expired otp
    if (expiredAt <= Date.now()) return next(new OtpExpired());
    //  math remaining ban time
    if (otpBan > Date.now() || expiredAt <= Date.now()) {
      const remaining = Math.ceil((otpBan - Date.now()) / 1000 / 60);

      return next(new next(new MathRemainingTime(remaining)));
    }

    // Ban user after 5 wrong tries
    const isMatch = await user.compareOtp(otp);
    if (!isMatch) {
      user.emailOtp.otpAttempts = (user.emailOtp.otpAttempts || 0) + 1;

      if (user.emailOtp.otpAttempts >= 5) {
        user.emailOtp.otpBan = Date.now() + 5 * 60 * 1000;
        user.emailOtp.otpAttempts = 0;
      }

      await user.save();
      return next(new InvalidOtp());
    }

    user.Confirmed = true;
    user.emailOtp = undefined;
    user.passwordOtp = undefined;
    await user.save();
    success({ res, message: "Email confirmed successfully", status: 202 });
  } catch (error) {
    return next(error);
  }
};

export const resendCode = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return next(new Error("Email is required", { cause: 400 }));
    const user = await findOne(authModel, { email });

    if (!user) return next(new UserNotFoundError());
    const generate = createOtp();
    const otp = generate();

    if (!user.Confirmed && otpTypes.email) {
      user.emailOtp.otp = otp;
      user.emailOtp.expiredAt = Date.now() + 1 * 60 * 1000;
    }

    if (user.Confirmed && otpTypes.password) {
      user.passwordOtp.otp = otp;
      user.passwordOtp.expiredAt = Date.now() + 1 * 60 * 1000;
    }

    user.save();
    emailEmitter.emit("resendCode", {
      email: user.email,
      otp,
      name: user.userName,
    });

    return success({ res });
  } catch (error) {
    return next(error);
  }
};

export const forgetPass = async (req, res, next) => {
  const { email } = req.body;
  const user = await findOne(authModel, { email });

  if (!user) return next(new UserNotFoundError());

  if (!user.Confirmed) return next(new NotConfirmedEmail());

  if (user.passwordOtp && user.passwordOtp.expiredAt > Date.now()) {
    return next(
      new Error("OTP was already sent. Please wait until it expires.", {
        cause: 409,
      })
    );
  }

  const generate = createOtp();
  const otp = generate();

  emailEmitter.emit("forgetPassword", {
    email: user.email,
    name: user.userName,
    otp,
  });

  user.passwordOtp = {
    otp,
    expiredAt: Date.now() + 1 * 60 * 1000, // 1 min expiry
    otpPasswordAttempts: 0,
    otpPasswordBan: 0,
  };
  await user.save();

  return success({ res });
};

export const updatePass = async (req, res, next) => {
  const { otp, email, newPassword } = req.body;
  const user = await findOne(authModel, { email });
  if (!user) return next(new UserNotFoundError());
  let { otpPasswordBan, expiredAt } = user.passwordOtp;

  if (otpPasswordBan > Date.now()) {
    const remaining = Math.ceil((otpPasswordBan - Date.now()) / 1000 / 60);

    return next(new MathRemainingTime(remaining));
  }

  if (expiredAt < Date.now()) {
    user.passwordOtp = undefined;
    await user.save();
    return next(new OtpExpired());
  }

  // ban user
  const isOtpPasswordIsMatch = await user.comparePassOtp(otp);

  if (!isOtpPasswordIsMatch) {
    user.passwordOtp.otpPasswordAttempts =
      (user.passwordOtp.otpPasswordAttempts || 0) + 1;

    if (user.passwordOtp.otpPasswordAttempts >= 5) {
      user.passwordOtp.otpPasswordBan = Date.now() + 5 * 60 * 1000;
      user.passwordOtp.otpPasswordAttempts = 0;
    }

    await user.save();
    return next(new InvalidOtp());
  }
  const same = await user.comparePass(newPassword);
  if (same)
    return next(
      new Error(
        "This password your are using it already...please inter another password",
        { cause: 409 }
      )
    );

  user.password = newPassword;
  user.passwordOtp = undefined;
  await user.save();

  await deleteMany(sessionScheme, { userId: user._id });

  success({ res });
};

export const socialLogin = async (req, res, next) => {
  try {
    const { token } = req.body;
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.CLIENT_ID,
    });

    const { name, email, email_verified, phone } = ticket.getPayload();

    let user = await findOne(authModel, { email: email });

    if (!user) {
      user = await create(authModel, {
        userName: name,
        email: email,
        Confirmed: email_verified,
        phone: phone || null,
        provider: Providers.google,
      });
    }

    const activeSession = await findOne(sessionScheme, { userId: user._id });
    if (activeSession)
      return next(
        new Error("User already signed in on another device", { cause: 409 })
      );

    const accessToken = jwt.sign({ id: user._id }, process.env.ACCESS_TOKEN, {
      expiresIn: "1h",
    });

    const refreshToken = jwt.sign({ id: user._id }, process.env.REFRESH_TOKEN, {
      expiresIn: "7d",
    });

    await create(sessionScheme, {
      userId: user._id,
      currentToken: accessToken,
      token: accessToken,
      isLogin: true,
    });

    success({
      res,
      status: 201,
      message: "User created successfully",
      data: { accessToken, refreshToken },
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    // logout with user id
    const { authorization } = req.headers;
    if (!authorization)
      return next(new Error("Token not found", { cause: 404 }));
    const session = await find(sessionScheme);

    const isMath = session.find((s) => compare(authorization, s.currentToken));
    if (!isMath) return next(new Error("User is logged out", { cause: 404 }));
    const user = await findOneAndDelete(sessionScheme, { _id: isMath._id });

    if (!user) {
      return next(new UserNotFoundError());
    }

    success({ res, message: "User logged out successfully" });
  } catch (error) {
    return next(error);
  }
};

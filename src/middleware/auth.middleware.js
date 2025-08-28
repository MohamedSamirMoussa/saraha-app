import jwt from "jsonwebtoken";
import { findById } from "../DB/DBservices/DBservices.js";
import { authModel } from "../models/authModel/auth.model.js";
export const dataTypes = {
  access: "access",
  refresh: "refresh",
};

export const Providers = {
  system: "system",
  google: "google",
};

Object.freeze(dataTypes, Providers);

export const decoded = async ({
  tokenType = dataTypes.access,
  token,
  next,
}) => {
  try {
    if (!token) {
      return next(new Error("please send token", { cause: 404 }));
    }

    let signature = "";
    if (tokenType === dataTypes.access) {
      signature = process.env.ACCESS_TOKEN;
    } else {
      signature = process.env.REFRESH_TOKEN;
    }

    const payload = jwt.verify(token, signature);

    const user = await findById(authModel, payload.id);
    if (!user) return next(new Error("user not found", { cause: 404 }));
    if (!user.Confirmed)
      return next(new Error("User not confirmed", { cause: 409 }));

    return user;
  } catch (error) {
    return next(error);
  }
};

export const verifyAuth = ({ activation = false }) => {
  return async (req, res, next) => {
    const { authorization } = req.headers;
    const user = await decoded({ token: authorization, next });
    if (activation === false) {
      if (!user?.isActive)
        return next(new Error("User is deleted", { cause: 409 }));
    }
    req.user = user;
    next();
  };
};

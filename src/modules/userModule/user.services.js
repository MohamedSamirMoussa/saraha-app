import {
  deleteMany,
  find,
  findById,
  findOne,
  updateOne,
} from "../../DB/DBservices/DBservices.js";
import { authModel } from "../../models/authModel/auth.model.js";
import { sessionScheme } from "../../models/authModel/sessionAuth.js";
import { messageModel } from "../../models/messageModel/message.model.js";
import {
  EmailAlreadyExistError,
  InvalidOtp,
  OtpExpired,
  UserNotFoundError,
} from "../../utils/Errors/Errors.js";
import {
  deleteByFolder,
  destroyFile,
  uploadSingleFile,
} from "../../utils/multer/cloud.sercives.js";
import { createOtp, emailEmitter } from "../../utils/sendOtp/emailEvent.js";
import { success } from "../../utils/successHandler/success.js";

export const getAllUsers = async (req, res, next) => {
  try {
    const users = await find(
      authModel,
      "-password -emailOtp -passwordOtp -provider -__v"
    );
    if (!users) return next(new Error("No users found", { cause: 404 }));
    return success({ res, data: users });
  } catch (error) {
    return next(error);
  }
};

export const getSingleUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await findById(
      authModel,
      id,
      "-password -emailOtp -passwordOtp -provider -__v"
    );

    if (!user) return next(new UserNotFoundError());

    return success({ res, data: user });
  } catch (error) {
    return next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { userName, phone } = req.body;
    const user = req.user;
    if (!user) return next(new UserNotFoundError());
    const data = await updateOne(
      authModel,
      { _id: user._id },
      {
        userName,
        phone,
      }
    );

    return success({ res, data, message: "User updated successfully" });
  } catch (error) {
    return next(error);
  }
};

export const updateEmail = async (req, res, next) => {
  try {
    const { newEmail } = req.body;
    const user = req.user;
    const isExist = await findOne(authModel, { email: newEmail });
    if (!user) return next(new UserNotFoundError());

    if (isExist || user.email === newEmail)
      return next(new EmailAlreadyExistError());

    // old Email OTP
    const generate = createOtp();
    const oldEmailOtp = generate();
    user.emailOtp.otp = oldEmailOtp;
    user.emailOtp.expireAt = Date.now() + 5 * 60 * 1000;
    emailEmitter.emit("confirmEmail", {
      email: user.email,
      otp: oldEmailOtp,
      name: user.userName,
    });

    // new Email OTP
    const newEmailOtp = generate();
    user.newEmailOtp.otp = newEmailOtp;
    user.newEmailOtp.expireAt = Date.now() + 5 * 60 * 1000;
    emailEmitter.emit("confirmEmail", {
      email: newEmail,
      otp: newEmailOtp,
      name: user.userName,
    });
    user.Confirmed = false;
    user.newEmail = newEmail;
    await deleteMany(sessionScheme, { userId: user._id });
    await user.save();

    return success({
      res,
    });
  } catch (error) {
    return next(error);
  }
};

export const confirmEmailUpdated = async (req, res, next) => {
  const { email, newEmailOtp, oldEmailOtp } = req.body;
  const user = await findOne(authModel, { email });
  if (!user) return next(new UserNotFoundError());

  const userOtpDate = await user.newEmailOtp.expiredAt;
  if (userOtpDate <= Date.now()) return next(new OtpExpired());

  const newOtpMatch = await user.compareNewEmailOtp(newEmailOtp);
  const oldOtpMatch = await user.compareOtp(oldEmailOtp);
  console.log(oldEmailOtp);

  console.log(newOtpMatch, "new otp");
  console.log(oldOtpMatch, "old otp");

  if (!newOtpMatch || !oldOtpMatch) return next(new InvalidOtp());

  user.email = user.newEmail;
  user.Confirmed = true;
  user.newEmailOtp = undefined;
  user.newEmail = undefined;
  user.emailOtp = undefined;
  user.save();

  return success({ res });
};

export const userSoftDelete = async (req, res, next) => {
  const user = req.user;

  if (!user) {
    return next(new UserNotFoundError());
  }
  user.isActive = false;
  user.Confirmed = false;
  await deleteMany(sessionScheme, { userId: user._id });

  user.save();
  return success({ res });
};

export const userRestoreAccount = async (req, res, next) => {
  const user = req.user;
  const { email } = req.body;
  if (!user || user.email !== email) return next(new UserNotFoundError());
  if (user.isActive) return next(new Error("User is Exist", { cause: 409 }));
  const generate = createOtp();
  const otp = generate();
  user.emailOtp.otp = otp;
  user.emailOtp.expiredAt = Date.now() + 5 * 60 * 1000;
  user.Confirmed = false;
  await user.save();
  emailEmitter.emit("confirmEmail", {
    email: user.email,
    otp,
    name: user.userName,
  });

  return success({ res });
};

export const confirmRestore = async (req, res, next) => {
  const { email, otp } = req.body;
  const user = await findOne(authModel, { email });
  if (!user) return next(new UserNotFoundError());
  if (user.emailOtp.otp <= Date.now()) return next(new OtpExpired());
  const isMatch = await user.compareOtp(otp);
  if (!isMatch) return next(new InvalidOtp());
  user.Confirmed = true;
  user.emailOtp = undefined;
  user.isActive = true;
  await user.save();
  return success({ res });
};

export const uploadImage = async (req, res, next) => {
  const file = req.file;
  const user = req.user;

  const { secure_url, public_id } = await uploadSingleFile({
    path: file.path,
    folder: `users/${user.userName}_${user._id}/profile`,
  });

  if (user.profileImage?.public_id) {
    await destroyFile({ public_id: user.profileImage?.public_id });
  }

  user.profileImage = { secure_url, public_id };
  await user.save();
  success({ res, data: user });
};

export const uploadCoverImage = async (req, res, next) => {
  const user = req.user;

  let coverImages = [];

  for (const file of req.files) {
    const { public_id, secure_url } = await uploadSingleFile({
      path: file.path,
      folder: `users/${user.userName}_${user._id}/cover`,
    });

    coverImages.push({ public_id, secure_url });
  }

  user.coverImages = coverImages;
  await user.save();

  success({ res, data: user });
};

export const hardDelete = async (req, res, next) => {
  const user = req.user;

  await deleteMany(sessionScheme, { userId: user._id });
  await deleteMany(messageModel, { receiverId: user._id });

  if (!user) return next(new UserNotFoundError());

  if (user.profileImage?.public_id || user.coverImages?.public_id) {
    await deleteByFolder({ prefix: `users/${user.userName}_${user._id}` });
  }
  user.profileImage = undefined;
  user.coverImages = undefined;
  await user.save();
  await user.deleteOne();
  success({ res });
};

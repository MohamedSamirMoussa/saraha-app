import {
  create,
  deleteMany,
  findById,
} from "../../DB/DBservices/DBservices.js";
import { authModel } from "../../models/authModel/auth.model.js";
import { messageModel } from "../../models/messageModel/message.model.js";
import { UserNotFoundError } from "../../utils/Errors/Errors.js";
import { uploadManyFiles } from "../../utils/multer/cloud.sercives.js";
import { success } from "../../utils/successHandler/success.js";

export const sendMassage = async (req, res, next) => {
  const { content, receiverId, senderId } = req.body;

  const files = req.files;
  if (receiverId === senderId) {
    return next(
      new Error("You can't send message to yourself", { cause: 409 })
    );
  }
  let sender;
  if (senderId) {
    sender = await findById(authModel, senderId);
    if (!sender) return next(new UserNotFoundError());
  }

  const receiver = await findById(authModel, receiverId);

  if (!receiver) return next(new UserNotFoundError());

  let images = [];

  if (files.length > 0) {
    let paths = [];

    for (const file of req.files) {
      paths.push(file.path);
    }
    images = await uploadManyFiles({
      paths,
      folder: `/users/messages/${receiverId}`,
    });
  }

  const message = await create(messageModel, {
    content,
    receiverId,
    senderId,
    images,
  });

  success({ res, data: message, status: 201 });
};

export const getUserMessages = async (req, res, next) => {
  const userId = req.user._id;

  const user = await authModel
    .findById(userId)
    .populate([
      {
        path: "message",
        populate: [
          {
            path: "senderId",
            select: "userName email",
          },
        ],
      },
    ])
    .select("-emailOtp -passwordOtp -password -phone");

  success({ res, data: user });
};

export const updateMessage = async (req, res, next) => {
  const userId = req.user._id;
  const { messageId } = req.params;
  const { content } = req.body;
  const user = await findById(authModel, userId);
  if (!user) return next(new UserNotFoundError());
  const message = await messageModel.findById(messageId);
  if (
    message?.senderId.toString() !== user._id.toString() ||
    !message.senderId
  ) {
    return next(
      new Error("Not authorized to update this message", { cause: 403 })
    );
  }

  message.content = content;
  await message.save();

  success({ res });
};

export const deleteMessage = async (req, res, next) => {
  const userId = req.user._id;
  const { messageId } = req.params;

  const user = await findById(authModel, userId);
  if (!user) return next(new UserNotFoundError());
  const message = await findById(messageModel, messageId);
  if (!message) return next(new Error("message not found", { cause: 404 }));

  if (
    message?.senderId.toString() !== user._id.toString() ||
    !message.senderId
  ) {
    return next(
      new Error("Not authorized to update this message", { cause: 403 })
    );
  }
  await message.deleteOne();

  success({ res });
};

export const deleteAllMessages = async (req, res, next) => {
  const userId = req.user._id;
  const user = await findById(authModel, userId);
  if (!user) return next(new UserNotFoundError());

  const deleted = await deleteMany(messageModel, {
    $or: [{ senderId: userId, receiverId: userId }],
  });

  success({ res, data: deleted });
};

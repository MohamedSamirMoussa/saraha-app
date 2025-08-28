import { Router } from "express";
import { fileType, uploadFile } from "../../utils/multer/multer.colud.js";
import { deleteAllMessages, deleteMessage, getUserMessages, sendMassage, updateMessage } from "./message.services.js";
import { verifyAuth } from "../../middleware/auth.middleware.js";

export const messageRouter = Router({
  strict: true,
  caseSensitive: true,
});

messageRouter.post(
  "/send-message",
  uploadFile({ type: fileType.image }).array("images"),
  sendMassage
);

messageRouter.get(
  "/get-messages",
  verifyAuth({activation:false}),
  getUserMessages
);

messageRouter.patch(
  "/update-message/:messageId",
  verifyAuth({activation:false}),
  updateMessage
);

messageRouter.delete(
  "/delete-message/:messageId",
  verifyAuth({activation:false}),
  deleteMessage
);
messageRouter.delete(
  "/delete-all-messages",
  verifyAuth({activation:false}),
  deleteAllMessages
);

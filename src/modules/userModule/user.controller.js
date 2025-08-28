import { Router } from "express";
import {
  confirmEmailUpdated,
  confirmRestore,
  getAllUsers,
  getSingleUser,
  hardDelete,
  updateEmail,
  updateUser,
  uploadCoverImage,
//   uploadCoverImage,
  uploadImage,
  userRestoreAccount,
  userSoftDelete,
} from "./user.services.js";
import { dataTypes, verifyAuth } from "../../middleware/auth.middleware.js";
import { fileType, uploadFile } from "../../utils/multer/multer.colud.js";

export const userRouter = Router({
  strict: true,
  caseSensitive: true,
});

userRouter.get("/", verifyAuth(dataTypes.access), getAllUsers);
userRouter.get("/:id", getSingleUser);
userRouter.patch("/update-user", verifyAuth(dataTypes.access), updateUser);
userRouter.patch("/update-email", verifyAuth(dataTypes.access), updateEmail);
userRouter.patch("/confirmed-update-email", confirmEmailUpdated);
userRouter.patch(
  "/soft-delete",
  verifyAuth({ activation: false }),
  userSoftDelete
);
userRouter.patch(
  "/restore",
  verifyAuth({ activation: true }),
  userRestoreAccount
);
userRouter.post("/upload-image" , verifyAuth({ activation: false }) , uploadFile({type:fileType.image}).single("image") , uploadImage)
userRouter.post("/upload-cover-images" , verifyAuth({ activation: false }) , uploadFile({type:fileType.image}).array("images" , 5) , uploadCoverImage)
userRouter.patch("/confirm-restore", confirmRestore);
userRouter.delete("/delete", verifyAuth(dataTypes.access), hardDelete);
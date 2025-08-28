import { model, Schema, Types } from "mongoose";

const schema = new Schema(
  {
    content: {
      type: String,
      required: function () {
        if (this.images.length > 0) {
          return false;
        } else {
          return true;
        }
      },
    },
    images: {
      type: Array,
    },
    senderId: {
      type: Types.ObjectId,
      ref: "auth",
    },
    receiverId: {
      type: Types.ObjectId,
      ref: "auth",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const messageModel = model("messages", schema);

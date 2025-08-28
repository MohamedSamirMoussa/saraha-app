import mongoose, { Schema, set, Types } from "mongoose";
import { compare, hashed } from "../../utils/hashingandencryption/hashed.js";
import {
  decryption,
  encryption,
} from "../../utils/hashingandencryption/crypt.js";
import { Providers } from "../../middleware/auth.middleware.js";

export const schema = new Schema(
  {
    userName: {
      type: String,
      required: [true, "Username is required"],
    },
    email: {
      type: String,
      required: [true, "E-mail is required"],
      unique: true,
    },
    password: {
      type: String,
      required: function () {
        this.provider === Providers.system ? true : false;
      },
      set(value) {
        return hashed(value);
      },
    },
    phone: {
      type: String,
      set(value) {
        return encryption(value);
      },
      get(value) {
        return decryption(value);
      },
    },
    Confirmed: {
      type: Boolean,
      default: false,
    },
    emailOtp: {
      otp: {
        type: String,
        set(value) {
          return hashed(value);
        },
      },
      expiredAt: Date,
      otpAttempts: { type: Number, default: 0 },
      otpBan: { type: Date, default: null },
    },
    newEmailOtp: {
      otp: {
        type: String,
        set(value) {
          return hashed(value);
        },
      },
      expiredAt: Date,
    },
    newEmail: String,
    changedAt: Date,
    passwordOtp: {
      otp: {
        type: String,
        set(value) {
          return hashed(value);
        },
      },
      otpPasswordAttempts: { type: Number, default: 0 },
      otpPasswordBan: { type: Date, default: null },
      expiredAt: Date,
    },
    provider: {
      type: String,
      enum: Object.values(Providers),
      default: Providers.system,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    profileImage: {
      public_id: String,
      secure_url: String,
    },
    coverImages: [
      {
        public_id: String,
        secure_url: String,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      getters: true,
    },
    toObject: {
      getters: true,
    },
    methods: {
      async comparePass(pass) {
        return await compare(pass, this.password);
      },
      async compareOtp(otp) {
        if (!this.emailOtp?.otp) return false;
        return await compare(otp, this.emailOtp?.otp);
      },
      async comparePassOtp(otp) {
        return await compare(otp, this.passwordOtp?.otp);
      },
      async compareNewEmailOtp(otp) {
        return await compare(otp, this.newEmailOtp.otp);
      },
    },
  }
);

schema.virtual("message", {
  localField: "_id",
  foreignField: "receiverId",
  ref: "messages",
});

export const authModel = mongoose.model("auth", schema);

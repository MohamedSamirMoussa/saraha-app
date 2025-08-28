import { model, Schema, Types } from "mongoose";
import { compare, hashed } from "../../utils/hashingandencryption/hashed.js";

const schema = new Schema(
  {
    isLogin: {
      type: Boolean,
      default: false,
    },
    currentToken: {
      type: String,
      default: null,
      set(value) {
        return hashed(value)
      }
    },
    userId: {
      type: Types.ObjectId,
      ref: "auth",
      required: true,
      index:true
    }
  },
  {
    timestamps: true,
    toJSON:{
      getters:true
    },
    toObject:{
      getters:true
    },
    methods:{
      compareToken(tkn) {
        return compare(tkn , this.currentToken)
      }
    }
  }
);

export const sessionScheme = model("sessionAuth", schema);

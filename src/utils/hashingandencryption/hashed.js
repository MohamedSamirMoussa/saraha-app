import bcrypt from "bcrypt";
import "dotenv/config";

export const hashed = (text) => {
  return bcrypt.hashSync(text, Number(process.env.SALT));
};

export const compare = (text, hashedText) => {
  if (!text || !hashedText) return false;
  return bcrypt.compareSync(text, hashedText);
};

import multer from "multer";

export const fileType = {
  image: ["image/gif", "image/png", "image/jpeg", "image/webp"],
  video: ["video/mp4", "video/webm"],
};

export const uploadFile = ({ type = fileType.image }) => {
  const storage = multer.diskStorage({});

  const fileFilter = (req, file, callback) => {
    if (type.includes(file.mimetype)) {
      return callback(null, true);
    }
    return callback(new Error("invalid file type", { cause: 400 }), false);
  };

  return multer({
    storage,
    fileFilter,
  });
};

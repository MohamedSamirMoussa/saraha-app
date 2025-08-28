import { cloudConfig } from "./cloudinary.js";

export const uploadSingleFile = async ({ path, folder = "others" }) => {
  const { public_id, secure_url } = await cloudConfig().uploader.upload(path, {
    folder: `${process.env.APP_NAME}/${folder}`,
  });

  return { public_id, secure_url };
};

export const uploadManyFiles = async ({ paths = [], folder = "" }) => {
  let images = [];
  for (const path of paths) {
    const { public_id, secure_url } = await uploadSingleFile({ path, folder });
    images.push({ public_id, secure_url });
  }

  return images;
};

export const destroyFile = async ({ public_id }) => {
  await cloudConfig().uploader.destroy(public_id);
};

export const destroyFiles = async ({ public_ids = [] }) => {
  await cloudConfig().api.delete_all_resources(public_ids);
};

export const deleteByPrefix = async ({ prefix = "" }) => {
  await cloudConfig().api.delete_resources_by_prefix(
    `${process.env.APP_NAME}/${prefix}`
  );
};

export const deleteByFolder = async ({ prefix = "" }) => {
  await cloudConfig().api.delete_resources_by_prefix(
    `${process.env.APP_NAME}/${prefix}`
  );
  await cloudConfig().api.delete_folder(`${process.env.APP_NAME}/${prefix}`);
};

import cloudinary from "../../../config/cloudinary.config";
import type { SignalementMedia } from "../../../config/multers/compress.sign";

export type CloudinaryUploadResult = {
  url: string;
  publicId: string;
  resourceType: string;
  mimetype: string;
};

export const UploadToCloudinary = async (
  filePath: string,
  resourceType: "image" | "video",
): Promise<CloudinaryUploadResult> => {
  const result = await cloudinary.uploader.upload(filePath, {
    folder: "multer",
    resource_type: resourceType,
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type,
    mimetype: resourceType === "image" ? "image" : "video",
  };
};

export const UploadCompressedSignalementFiles = async (
  files: SignalementMedia[],
): Promise<CloudinaryUploadResult[]> => {
  return Promise.all(
    files.map((file) => {
      const isImage = file.mimetype.startsWith("image/");
      return UploadToCloudinary(
        file.path,
        isImage ? "image" : "video",
      ).then((result) => ({
        ...result,
        mimetype: file.mimetype,
      }));
    }),
  );
};

export const RemoveCloudinarySignalementFiles = async (
  files: CloudinaryUploadResult[],
): Promise<void> => {
  await Promise.all(
    files.map((file) =>
      cloudinary.uploader.destroy(file.publicId, {
        resource_type: file.resourceType as "image" | "video",
      }),
    ),
  );
};
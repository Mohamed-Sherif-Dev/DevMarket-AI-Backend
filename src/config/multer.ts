import multer from "multer"
import { CloudinaryStorage } from "multer-storage-cloudinary"
import { cloudinary } from "./cloudinary"

const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "devmarket/products",
    allowed_formats: ["jpg", "jpeg", "png", "webp"],
    transformation: [{ width: 800, height: 600, crop: "fill" }],
  } as any,
})

const fileStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "devmarket/files",
    resource_type: "raw",
    allowed_formats: ["zip", "pdf", "mp4", "mp3", "json", "csv"],
  } as any,
})

export const uploadImage = multer({
  storage: imageStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
})

export const uploadFile = multer({
  storage: fileStorage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
})
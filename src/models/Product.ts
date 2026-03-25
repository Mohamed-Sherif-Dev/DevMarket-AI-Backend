import mongoose, { Document, Schema } from "mongoose"

export interface IProduct extends Document {
  title: string
  description: string
  price: number
  image?: string
  imagePublicId?: string
  fileUrl?: string
  filePublicId?: string
  category: string
  tags: string[]
  featured: boolean
  downloads: number
  seller: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const ProductSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String },
    imagePublicId: { type: String },
    fileUrl: { type: String },
    filePublicId: { type: String },
    category: { type: String, required: true },
    tags: [{ type: String }],
    featured: { type: Boolean, default: false },
    downloads: { type: Number, default: 0 },
    seller: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
)

// Text search index
ProductSchema.index({ title: "text", description: "text", tags: "text" })
ProductSchema.index({ category: 1, price: 1 })
ProductSchema.index({ seller: 1 })

export const Product = mongoose.model<IProduct>("Product", ProductSchema)
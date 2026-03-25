import mongoose, { Document, Schema } from "mongoose"

interface IOrderItem {
  product: mongoose.Types.ObjectId
  price: number
  downloadUrl?: string
}

export interface IOrder extends Document {
  user: mongoose.Types.ObjectId
  items: IOrderItem[]
  total: number
  status: "PENDING" | "PAID" | "FAILED" | "REFUNDED"
  stripeId?: string
  createdAt: Date
}

const OrderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
        price: { type: Number, required: true },
        downloadUrl: { type: String },
      },
    ],
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "REFUNDED"],
      default: "PENDING",
    },
    stripeId: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
)

export const Order = mongoose.model<IOrder>("Order", OrderSchema)
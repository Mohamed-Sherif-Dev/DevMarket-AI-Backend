import mongoose, { Document } from "mongoose";
interface IOrderItem {
    product: mongoose.Types.ObjectId;
    price: number;
    downloadUrl?: string;
}
export interface IOrder extends Document {
    user: mongoose.Types.ObjectId;
    items: IOrderItem[];
    total: number;
    status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
    stripeId?: string;
    createdAt: Date;
}
export declare const Order: mongoose.Model<IOrder, {}, {}, {}, mongoose.Document<unknown, {}, IOrder, {}, mongoose.DefaultSchemaOptions> & IOrder & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IOrder>;
export {};
//# sourceMappingURL=Orders.d.ts.map
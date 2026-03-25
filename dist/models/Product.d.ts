import mongoose, { Document } from "mongoose";
export interface IProduct extends Document {
    title: string;
    description: string;
    price: number;
    image?: string;
    imagePublicId?: string;
    fileUrl?: string;
    filePublicId?: string;
    category: string;
    tags: string[];
    featured: boolean;
    downloads: number;
    seller: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}
export declare const Product: mongoose.Model<IProduct, {}, {}, {}, mongoose.Document<unknown, {}, IProduct, {}, mongoose.DefaultSchemaOptions> & IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IProduct>;
//# sourceMappingURL=Product.d.ts.map
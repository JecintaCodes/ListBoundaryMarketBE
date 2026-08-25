import { Schema, model } from "mongoose";
import { IProduct } from "../interface.js";


interface IProductData extends IProduct, Document{}


const productModel = new Schema<IProductData>(
  {
    name: { type: String, required: true, unique: true },
    price: { type: Number, required: true },
    category: { type: String, required: true, index: true }, // 'Grains', 'Oils', etc.
    image: { type: String },
    stock: { type: Number, default: 0 },
    description: { type: String }

  },
  { timestamps: true },
);
export default model<IProductData>("products", productModel)
import { Schema, model } from "mongoose";
import { ICategory } from "../interface.js";


interface ICategoryData extends ICategory, Document{}


const categoryModel = new Schema<ICategoryData>(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
    imageUrl: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);
export default model<ICategoryData>("categories", categoryModel);

import { Schema, model, Document } from "mongoose";
import { IOrder } from "../interface.js";


export interface IOrderData extends IOrder, Document {}

const orderSchema = new Schema<IOrderData>(
  {
    user: { type: Schema.Types.ObjectId, ref: "users", required: true },
    items: [
      {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, default: 1 },
        isFromDB: { type: Boolean, default: false },
        productId: { type: Schema.Types.ObjectId, ref: "Products", required: false },
      },
    ],
    subTotal: { type: Number, required: true },
    platformFee: { type: Number, required: true },
    grandTotal: { type: Number, required: true },
    status: {
      type: String,
     enum: ["draft", "pending", "paid", "completed", "submitted",
      
      "processing",
      "shipped",
      "delivered",
      "cancelled",], // Add it here
    default: "pending"
    },
  },
  { timestamps: true },
);

export default model<IOrderData>("orders", orderSchema);

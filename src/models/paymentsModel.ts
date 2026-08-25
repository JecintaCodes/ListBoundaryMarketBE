import { Schema, model, Document } from "mongoose";
import { IPayment } from "../interface.js";


interface iPaymentData extends IPayment, Document{}

const paymentModel = new Schema<iPaymentData>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "orders", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "users", required: true },
    reference: { type: String, required: true, unique: true },
    amount: { type: Number, required: true },
    status: { type: String, enum: ["initiated", "success", "failed"], default: "initiated" },
    channel: { type: String }
  },
  { timestamps: true }
);

export default model<iPaymentData>("payments", paymentModel);
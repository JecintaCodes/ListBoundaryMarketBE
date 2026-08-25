import { Schema, model, Document, Types } from 'mongoose';
import { IListDocument } from '../interface.js';



interface IListData extends IListDocument, Document{}


const listModel = new Schema<IListData>({
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        itemName: { type: String, required: true },
        estimatedPrice: { type: Number, required: true, default: 0 },
        quantity: { type: Number, default: 1 },
        amount: { type: Number, required: true }, // Calculated field
        category: { type: String, required: true },
        isMarketItem: { type: Boolean, default: true },
        productId: { type: Schema.Types.ObjectId, ref: 'Product' }
    }],
    totalEstimatedValue: { type: Number, default: 0 },
    status: { 
        type: String, 
        enum: ['draft', 'submitted', 'converted_to_order'], 
        default: 'draft' 
    }
}, { timestamps: true });
export default model<IListData>("lists", listModel);
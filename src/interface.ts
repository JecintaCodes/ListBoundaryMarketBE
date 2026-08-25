

export interface IUser {
    fullName: string;
    email: string;
    password?: string; // Optional because we might exclude it in queries
    phoneNumber: string;
    address?: string;
    role: 'customer' | 'admin';
    isVerified: boolean;
    verificationToken?: string;
    createdAt: Date;
    updatedAt: Date;
}


export interface IProduct {
    name: string;
    price: number;
    category: string;
    image?: string;
    description?: string;
    inStock: boolean;
    createdAt: Date;
    updatedAt: Date;
     stock: number;
   
}

export interface ICategory {
    name: string;
    description?: string;
    imageUrl?: string;
    isActive: boolean;
}

import { Types } from 'mongoose';

// export interface IOrderItem {
//     product: Types.ObjectId | IProduct;
//     quantity: number;
//     priceAtPurchase: number;
// }

// export interface IOrder {
//     user: Types.ObjectId;
//     items: {
//         name: string;      // Manual item from their list
//         price: number;     // Estimated market price
//         isFromDB: boolean; // True if they picked our product, False if typed manually
//         productId?: Types.ObjectId; 
//         quantity: number;
//     }[];
//     totalAmount: number, // Logic will check if >= 5000
//     subTotal: number;      // Sum of items
//     platformFee: number;   // Our cut
//     grandTotal: number;    // subTotal + platformFee
//     status: 'draft' | 'pending' | 'paid';
// }


export interface IListItem {
    itemName: string;       
    estimatedPrice: number; 
    quantity: number;       
    amount: number;         // New: total for this specific item (price * quantity)
    category: string;       
    isMarketItem: boolean;  
    productId?: Types.ObjectId; 
}

export interface IListDocument extends Document {
    user: Types.ObjectId;
    items: IListItem[];
    totalEstimatedValue: number;
    status: 'draft' | 'submitted' | 'converted_to_order';
}
// export interface IListItem {
//     itemName: string;       // e.g., "Big Tubers of Yam"
//     estimatedPrice: number; // The price we assign or they see
//     quantity: number;       // e.g., 2
//     category: string;       // e.g., "Tubers" - used for the Upsell logic
//     isMarketItem: boolean;  // True if it's a manual entry, False if from our DB
//     productId?: Types.ObjectId; // Only if they picked a suggested product
// }
// export interface IListDocument extends Document {
//     user: Types.ObjectId;
//     items: IListItem[];
//     totalEstimatedValue: number;
//     status: 'draft' | 'submitted' | 'converted_to_order';
// }
export interface IOrderItem {
    name: string;           // Name from list or DB
    price: number;          // Price at the time of list creation
    quantity: number;
    isFromDB: boolean;      // Important for your "Upsell" logic
    productId?: Types.ObjectId | IProduct; // Link to DB product if it exists
}

export interface IOrder {
    user: Types.ObjectId;
    items: IOrderItem[];
    subTotal: number;      // Actual cost of goods
    platformFee: number;   // Your service charge
    grandTotal: number;    // The amount sent to Paystack (subTotal + platformFee)
    status: "draft" | "pending" | "paid" | "completed" | "submitted |"processing"|"shipped"|"delivered"|"cancelled",
    createdAt: Date;
    updatedAt: Date;
}
export interface IPayment {
  orderId: Types.ObjectId;
  userId: Types.ObjectId;
  reference: string; // The Paystack Ref
  amount: number;
  status: "initiated" | "success" | "failed";
  channel?: string; // card, bank_transfer, etc.
}
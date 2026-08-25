import { Schema, model ,Document, Types} from 'mongoose';
import { IUser } from '../interface.js';


 interface IUserData extends IUser, Document {}

const userModel = new Schema<IUserData>({
    fullName: { 
        type: String, 
        required: [true, "Full name is required"] 
    },
    email: { 
        type: String, 
        required: [true, "Email is required"], 
        unique: true,
        lowercase: true,
        trim: true
    },
    password: { 
        type: String, 
        required: [true, "Password is required"] 
    },
    phoneNumber: { 
        type: String, 
        required: [true, "Phone number is required"] 
    },
    address: { 
        type: String,
        default: "" 
    },
    role: { 
        type: String, 
        enum: ['customer', 'admin'], 
        default: 'customer' 
    },
    isVerified: { 
        type: Boolean, 
        default: false 
    },
    verificationToken: { 
        type: String 
    },
}, { 
    timestamps: true // This automatically adds createdAt and updatedAt
});

// We export the model with a Capital 'U'
// export const User = model('users', userModel);
// export default model("users", userModel)
export default model<IUserData>("users", userModel);
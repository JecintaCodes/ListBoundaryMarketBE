import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";
import sendEmail from "../utils/sendEmail.js";

// @desc    Register a new user
// @route   POST /api/v1/auth/register
export const registerUser = async (req: Request, res: Response) => {
    try {
        const { fullName, email, password, phoneNumber } = req.body;
        
        // 1. Generate 6-digit verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await userModel.create({
            fullName,
            email,
            password: hashedPassword,
            phoneNumber,
            verificationToken: verificationCode // Store code in your schema
        });

        // 2. Send the Email
        await sendEmail({
            email: user.email,
            subject: "Verify your Boundary Market Account",
            message: `Your verification code is: ${verificationCode}`
        });

        res.status(201).json({ 
            success: true, 
            message: "Registration successful! Check your email for the verification code." 
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) return res.status(401).json({ success: false, message: "Invalid credentials" });

        const isMatch = await bcrypt.compare(password, user?.password!);
        if (!isMatch) return res.status(401).json({ success: false, message: "Invalid credentials" });

        const token = jwt.sign(
            { id: user._id, role: user.role },
            "JacintaBoundaryMarketSecretKey2026@#%",
            { expiresIn: "7d" }
        );

        // The frontend will use this 'role' to decide the redirect
        res.status(200).json({
            success: true,
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                role: user.role, // 'customer', 'admin', or 'shopper'
                redirectPath: user.role === 'admin' ? '/admin/dashboard' : 
                              user.role === 'customer' ? '/market/list' : 
                              user.role === 'shopper' ? '/shopper/dashboard' : 
                              '/user/home'
            }
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};
export const verifyEmail = async (req: Request, res: Response) => {
    try {
        const { email, code } = req.body;

        const user = await userModel.findOne({ email, verificationToken: code });

        if (!user) {
            return res.status(400).json({ success: false, message: "Invalid code or email" });
        }

        user.isVerified = true;
        user.verificationToken = undefined; // Clear the code
        await user.save();

        res.status(200).json({ success: true, message: "Email verified successfully! You can now log in." });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const updateUserRole = async (req: Request, res: Response) => {
    try {
        const { userId, newRole } = req.body;

        // Valid roles for Boundary Market
        const validRoles = ['customer', 'shopper', 'admin'];

        if (!validRoles.includes(newRole)) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid role. Must be customer, shopper, or admin." 
            });
        }

        const user = await userModel.findByIdAndUpdate(
            userId, 
            { role: newRole }, 
            { new: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.status(200).json({ 
            success: true, 
            message: `User is now a ${newRole}`, 
            user 
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};
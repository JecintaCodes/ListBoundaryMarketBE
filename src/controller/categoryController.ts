import { Request, Response } from "express";
import categorymodel from "../models/categorymodel.js";
// Adjust path to your file name

// Create a new category
export const createCategory = async (req: Request, res: Response) => {
    try {
        const { name, description, imageUrl } = req.body;
        
        const category = await categorymodel.create({ 
            name, 
            description, 
            imageUrl 
        });

        res.status(201).json({ 
            success: true, 
            message: "Category created successfully",
            data: category 
        });
    } catch (error: any) {
        res.status(400).json({ 
            success: false, 
            error: error.message 
        });
    }
};

// Get all active categories for the shop
export const getCategories = async (req: Request, res: Response) => {
    try {
        const categories = await categorymodel.find({ isActive: true }).sort({ name: 1 });
        
        res.status(200).json({ 
            success: true, 
            count: categories.length, 
            data: categories 
        });
    } catch (error: any) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
};
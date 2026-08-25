import { Request, Response } from 'express';
import productModel from '../models/products.js';

export const getProductsByCategory = async (req: Request, res: Response) => {
    try {
        const { categoryName } = req.params;
        const products = await productModel.find({ category: categoryName });
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "Error fetching category" });
    }
};

export const createProduct = async (req: Request, res: Response) => {
    try {
        const { name, price, category, image, stock, description } = req.body;

        const product = await productModel.create({
            name,
            price,
            category,
            image,
            stock,
            description
        });

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            data: product
        });
    } catch (error: any) {
        res.status(400).json({ success: false, error: error.message });
    }
};

// @desc    Get all products
// @route   GET /api/v1/products
export const getAllProducts = async (req: Request, res: Response) => {
    try {
        const products = await productModel.find().sort({ createdAt: -1 });
        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// @desc    Get products by categories (For your List suggestions)
// @route   POST /api/v1/products/suggestions
export const getProductsByCategories = async (req: Request, res: Response) => {
    try {
        const { categories } = req.body; // Expecting ["Grains", "Oils"]

        const products = await productModel.find({
            category: { $in: categories },
            stock: { $gt: 0 }
        }).limit(6);

        res.status(200).json({
            success: true,
            data: products
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};

export const searchProducts = async (req: Request, res: Response) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.status(400).json({ success: false, message: "Search query is required" });
        }

        // Explicitly cast Product as a Model to satisfy the TypeScript compiler
        const products = await productModel.find({
            $or: [
                { name: { $regex: q as string, $options: "i" } },
                { category: { $regex: q as string, $options: "i" } }
            ]
        }).limit(20);

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};
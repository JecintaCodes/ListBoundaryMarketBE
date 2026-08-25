import { Request, Response } from 'express';
import productModel from '../models/products.js';
import listsModel from '../models/listsModel.js';

export const validateAndSuggest = async (req: Request, res: Response) => {
    try {
        const { items } = req.body; // Array of { productId, quantity }
        let currentTotal = 0;
        const productsInList = [];

        // Calculate current total
        for (const item of items) {
            const product = await productModel.findById(item.productId);
            if (product) {
                currentTotal += product.price * item.quantity;
                productsInList.push(product);
            }
        }

        if (currentTotal < 5000) {
            // Find suggestions from the same categories as items already in the list
            const categories = productsInList.map(p => p.category);
            const suggestions = await productModel.find({
                category: { $in: categories },
                _id: { $nin: items.map((i: any) => i.productId) }
            }).limit(4);

            return res.status(404).json({
                canCheckout: false,
                total: currentTotal,
                shortfall: 5000 - currentTotal,
                suggestions
            });
        }

        res.status(200).json({ canCheckout: true, total: currentTotal });
    } catch (error) {
        res.status(500).json({ message: "Error validating list" });
    }
};


// export const saveUserList = async (req: Request, res: Response) => {
//     try {
//         const { userId, items } = req.body;

//         if (!items || !Array.isArray(items)) {
//             return res.status(400).json({ success: false, message: "Items are required" });
//         }

//         let grandTotal = 0;
//         const suggestedCategories = new Set<string>();

//         // We use Promise.all because we are doing Database lookups inside a loop
//         const processedItems = await Promise.all(items.map(async (item: any) => {
//             const itemAmount = (item.estimatedPrice || 0) * (item.quantity || 1);
//             grandTotal += itemAmount;

//             // 🔍 AUTO-CATEGORY LOGIC
//             // Search for a product in your DB that matches the name the user typed
//             const matchedProduct = await productModel.findOne({ 
//                 name: { $regex: new RegExp(item.itemName, 'i') } 
//             });

//             let detectedCategory = "General"; // Default if not found
//             if (matchedProduct) {
//                 detectedCategory = matchedProduct.category;
//                 suggestedCategories.add(detectedCategory);
//             }

//             return { 
//                 ...item, 
//                 amount: itemAmount, 
//                 category: detectedCategory, // Automatically assigned from DB
//                 productId: matchedProduct ? matchedProduct._id : null
//             };
//         }));

//         const uniqueCategories = Array.from(suggestedCategories);

//         // THE 5,000 NAIRA RULE
//         if (grandTotal < 5000) {
//             return res.status(400).json({
//                 success: false,
//                 message: `Total is ₦${grandTotal.toLocaleString()}. Add ₦${(5000 - grandTotal).toLocaleString()} more.`,
//                 total: grandTotal,
//                 suggestions: uniqueCategories
//             });
//         }

//         const newList = await listsModel.create({
//             user: userId,
//             items: processedItems,
//             totalEstimatedValue: grandTotal,
//             status: 'submitted'
//         });

//         res.status(201).json({
//             success: true,
//             data: newList,
//             suggestions: uniqueCategories
//         });

//     } catch (error: any) {
//         res.status(500).json({ success: false, error: error.message });
//     }
// };

export const saveUserList = async (req: Request, res: Response) => {
    try {
        const { userId, items } = req.body;

        if (!items || !Array.isArray(items)) {
            return res.status(400).json({ success: false, message: "List items are required." });
        }

        let grandTotal = 0;
        const suggestedCategories = new Set<string>();

        // 🔄 Loop through the user's manual list
        const processedItems = await Promise.all(items.map(async (item: any) => {
            const itemAmount = (item.estimatedPrice || 0) * (item.quantity || 1);
            grandTotal += itemAmount;

            // 🔍 Find if this item exists in your Product DB to get its category
            const matchedProduct = await productModel.findOne({ 
                name: { $regex: new RegExp(item.itemName, 'i') } 
            });

            // If we find a match, we use its category, else default to "General"
            const categoryToUse = matchedProduct ? matchedProduct.category : "General";
            
            if (matchedProduct) {
                suggestedCategories.add(matchedProduct.category);
            }

            return { 
                ...item, 
                amount: itemAmount, 
                category: categoryToUse,
                productId: matchedProduct ? matchedProduct._id : null
            };
        }));

        const uniqueCategories = Array.from(suggestedCategories);

        // 🛑 ₦3000 Minimum Check
        if (grandTotal < 3000) {
            return res.status(400).json({
                success: false,
                message: `Total is ₦${grandTotal.toLocaleString()}. Add ₦${(3000 - grandTotal).toLocaleString()} more.`,
                total: grandTotal,
                suggestions: uniqueCategories 
            });
        }

        // ✅ Save the validated list
        const newList = await listsModel.create({
            user: userId,
            items: processedItems,
            totalEstimatedValue: grandTotal,
            status: 'submitted'
        });

        res.status(201).json({
            success: true,
            data: newList,
            suggestions: uniqueCategories
        });

    } catch (error: any) {
        res.status(500).json({ success: false, error: error.message });
    }
};
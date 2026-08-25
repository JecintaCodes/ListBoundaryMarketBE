import express, { Application, Request, Response } from 'express';
// imps
import cors from 'cors';
import helmet from 'helmet';
import connectDB from './config/database.js';
import morgan from 'morgan';
import listRouter from './router/listsRouter.js';
import categoryRouter from './router/categoryRouter.js';
import productRouter from './router/productRouter.js';
import orderRouter from './router/orderRouter.js';
import authRouter from './router/authRouter.js';
// Load environment variables

const PORT  =  5000;
const app: Application = express();

// Middleware
app.use(express.json());
app.use(cors());            // Allows your frontend to talk to this backend

app.use("/api/v1",authRouter)
app.use("/api/v1",listRouter)
app.use("/api/v1",categoryRouter)
app.use("/api/v1",productRouter)
app.use("/api/v1",orderRouter)

app.use(helmet())
app.use(morgan("dev"))    
// Main Route
app.get("/", (reqs: Request, res: Response) => {
    res.status(200).json({
        message: "Welcome to the Lists API",
        status: "Online"
    });
});

connectDB();
app.listen(PORT, () => {
    console.log(`🚀 Server is running to: ${PORT}`);
});
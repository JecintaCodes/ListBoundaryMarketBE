
import { connect } from "mongoose";
import env from "dotenv";
env.config();

const listDB: string = "mongodb://Jecinta:Jecinta@ac-v3rcjrf-shard-00-00.zxc8ay5.mongodb.net:27017,ac-v3rcjrf-shard-00-01.zxc8ay5.mongodb.net:27017,ac-v3rcjrf-shard-00-02.zxc8ay5.mongodb.net:27017/listsDatabase?ssl=true&replicaSet=atlas-r0m4kw-shard-0&authSource=admin&appName=Jecinta/"


export const connectDB = async () => {
    try {
//         if (!listDB) {
//   console.error("❌ FATAL ERROR: MONGO_URI_Online is not defined in .env");
//   console.log("Current Env Keys:", Object.keys(process.env)); // This will show you what IS there
//   process.exit(1); 
// }
        await connect(listDB).then(() => {
            console.log(`connected to ${listDB}`);
        });
    } catch (error: any) {
        console.log(`error connecting to ${listDB} ${error}`);
    }
};
export default connectDB;

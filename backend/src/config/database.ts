import mongoose from "mongoose";
import config from "./config.js";

export async function connectToDb(): Promise<void>{
    await mongoose.connect(config.MONGO_URI)
    .then(() => {
        console.log("Connected to db");
    })
}

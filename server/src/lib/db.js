import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const mongoURl = process.env.MONGO_URI;
    if (!mongoURl) {
      throw new Error("mongoURI is missing");
    }
    const con = await mongoose.connect(mongoURl);
    console.log(`MongoDB is connected to${con.connection.host}`);
  } catch (error) {
    console.error("MongoDB connection erroe", error.message);
    process.exit(1);
  }
};

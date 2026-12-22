
import mongoose from "mongoose";
import dns from "node:dns";

// Fix Node.js MongoDB SRV DNS resolution
dns.setServers(["1.1.1.1"]);

export async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error("MONGO_URI is missing.");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);

    console.log("MongoDB connected successfully!");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import User from "./models/User.js";
import Item from "./models/Item.js";

const demoUsers = [
  { name: "RoleGuard Admin", email: "admin@roleguard.dev", password: "AdminPass123!", role: "admin" },
  { name: "RoleGuard Manager", email: "manager@roleguard.dev", password: "ManagerPass123!", role: "manager" },
  { name: "RoleGuard Staff", email: "staff@roleguard.dev", password: "StaffPass123!", role: "staff" }
];

const demoItems = [
  ["Wireless Keyboard", "RG-1001", "Compact wireless keyboard", "Accessories", 42, 39.99],
  ["Optical Mouse", "RG-1002", "Ergonomic optical mouse", "Accessories", 68, 19.5],
  ["USB-C Hub", "RG-1003", "Seven-port USB-C hub", "Connectivity", 24, 54.0],
  ["27-inch Monitor", "RG-1004", "QHD productivity monitor", "Displays", 12, 289.0],
  ["Laptop Stand", "RG-1005", "Adjustable aluminum stand", "Accessories", 31, 44.95],
  ["Webcam HD", "RG-1006", "1080p USB webcam", "Video", 18, 69.0],
  ["Noise-Canceling Headset", "RG-1007", "Over-ear office headset", "Audio", 15, 119.0],
  ["Portable SSD", "RG-1008", "1TB portable solid-state drive", "Storage", 27, 99.0],
  ["Ethernet Adapter", "RG-1009", "USB-C gigabit ethernet adapter", "Connectivity", 50, 22.0],
  ["Desk Microphone", "RG-1010", "USB condenser microphone", "Audio", 9, 84.5]
];

try {
  await connectDB();

  for (const demo of demoUsers) {
    const { email, ...fields } = demo;
    const existing = await User.findOne({ email });
    if (!existing) await User.create({ ...fields, email });
    else {
      existing.name = fields.name;
      existing.role = fields.role;
      existing.active = true;
      await existing.save();
    }
  }

  const admin = await User.findOne({ email: "admin@roleguard.dev" });
  for (const [name, sku, description, category, quantity, unitPrice] of demoItems) {
    await Item.updateOne(
      { sku },
      { $setOnInsert: { name, sku, description, category, quantity, unitPrice, createdBy: admin._id } },
      { upsert: true }
    );
  }

  console.log("Seed complete. Existing records were preserved.");
  console.log("Demo logins: admin@roleguard.dev / AdminPass123!, manager@roleguard.dev / ManagerPass123!, staff@roleguard.dev / StaffPass123!");
} catch (error) {
  console.error("Seed failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

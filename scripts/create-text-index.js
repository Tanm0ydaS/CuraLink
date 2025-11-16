// scripts/create-text-index.js
require("dotenv").config({ path: ".env.local" });
const mongoose = require("mongoose");

async function run() {
  if (!process.env.MONGODB_URI) {
    console.error("MONGODB_URI missing in .env.local");
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;
  // Create a compound text index on name, profile.bio, profile.specialties
  try {
    await db.collection("users").createIndex(
      {
        name: "text",
        "profile.bio": "text",
        "profile.specialties": "text",
      },
      {
        name: "doctor_text_index",
        default_language: "english",
      }
    );
    console.log("Text index created on users (name, profile.bio, profile.specialties)");
  } catch (e) {
    console.error("Index creation failed:", e);
  }
  await mongoose.disconnect();
  process.exit(0);
}

run().catch((e) => { console.error(e); process.exit(1); });

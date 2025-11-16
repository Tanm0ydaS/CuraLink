require("dotenv").config({ path: ".env.local" });
const mongoose = require("mongoose");
const User = require("../models/User").default || require("../models/User");

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const docs = [
    {
      name: "Dr One",
      email: "dr1@example.com",
      role: "doctor",
      profile: {
        specialties: ["Cardiology"],
        bio: "Cardiologist",
        location: "Dhaka",
      },
    },
    {
      name: "Dr Two",
      email: "dr2@example.com",
      role: "doctor",
      profile: {
        specialties: ["Dermatology"],
        bio: "Dermatologist",
        location: "Dhaka",
      },
    },
  ];
  for (const d of docs) {
    await User.updateOne({ email: d.email }, { $set: d }, { upsert: true });
  }
  console.log("Seeded doctors");
  await mongoose.disconnect();
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});

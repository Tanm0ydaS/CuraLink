// scripts/seed-users.js
// CommonJS so you can run with `node scripts/seed-users.js`
const bcrypt = require("bcryptjs");
const path = require("path");

// adjust the require paths if your project structure differs
const { connectDB } = require(path.join(__dirname, "..", "lib", "db"));
const User = require(path.join(__dirname, "..", "models", "User"));

async function seed() {
  await connectDB();

  const users = [
    {
      name: "Demo Patient",
      email: "patient@example.com",
      password: "Patient123!", // plaintext here; we'll hash before saving
      role: "patient",
      profile: { phone: "000-000-0000", bio: "Demo patient" },
    },
    {
      name: "Demo Doctor",
      email: "doctor@example.com",
      password: "Doctor123!", // plaintext
      role: "doctor",
      profile: { specialties: ["General"], bio: "Demo clinician", phone: "111-111-1111", location: "Dhaka" },
    },
  ];

  for (const u of users) {
    // remove existing
    const existing = await User.findOne({ email: u.email });
    if (existing) {
      console.log("Removing existing user:", u.email);
      await User.deleteOne({ email: u.email });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(u.password, salt);

    const doc = await User.create({
      name: u.name,
      email: u.email,
      password: hashed,
      role: u.role,
      profile: u.profile,
    });

    console.log("Inserted:", doc.email, "with plain password:", u.password);
  }

  console.log("Seeding complete");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding error:", err);
  process.exit(1);
});

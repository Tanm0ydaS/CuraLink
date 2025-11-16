// scripts/verify-password.js
const path = require("path");
const bcrypt = require("bcryptjs");
const { connectDB } = require(path.join(__dirname, "lib", "db"));
const User = require(path.join(__dirname, "models", "User"));

async function run() {
  await connectDB();
  const u = await User.findOne({ email: "patient@example.com" }).lean();
  console.log("Found user:", !!u);
  if (!u) return process.exit(1);
  const plain = "Patient123!"; // replace with the password you try in the UI
  const ok = await bcrypt.compare(plain, u.password);
  console.log("bcrypt.compare result:", ok);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

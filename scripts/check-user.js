// scripts/check-user.js
const path = require("path");
const { connectDB } = require(path.join(__dirname, "lib", "db"));
const User = require(path.join(__dirname, "models", "User"));

async function run() {
  await connectDB();
  const u = await User.findOne({ email: "patient@example.com" }).lean();
  console.log("User record:", u);
  process.exit(0);
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

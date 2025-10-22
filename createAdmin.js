const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

// Import the User model
const User = require("./models/userModel");

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const createAdmin = async () => {
  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@healthbooker.com" });

    if (existingAdmin) {
      console.log("❌ Admin user already exists!");
      console.log("📧 Email: admin@healthbooker.com");
      process.exit(1);
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);

    const adminUser = new User({
      firstname: "Admin",
      lastname: "HealthBooker",
      email: "admin@healthbooker.com",
      password: hashedPassword,
      isAdmin: true,
      isDoctor: false,
      status: "approved",
    });

    await adminUser.save();

    console.log("✅ Admin user created successfully!");
    console.log("📧 Email: admin@healthbooker.com");
    console.log("🔑 Password: admin123");
    console.log("🎯 Role: Administrator");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
    process.exit(1);
  }
};

createAdmin();

import mongoose from "mongoose";
import dotenv from "dotenv";
import userModel from "../modules/user/user.model";
import { SettingsModel } from "../modules/settings/settings.model";

dotenv.config();

// --- Seed Data ---
const usersData = [
  {
    name: "Testing Admin",
    email: "admin@gmail.com",
    phoneNumber: "01735566789",
    password: "$2a$08$cUQ3uMdbQjlyDF/dgn5mNuEt9fLJZqq8TaT9aKabrFuG5wND3/mPO",
    role: "admin",
    isEmailVerified: true,
    address: {
      type: "Point" as const,
      coordinates: [0, 0]
    }
  },
  {
    name: "Testing User",
    email: "user@gmail.com",
    phoneNumber: "01734456873",
    birthday: new Date("2000-06-22"),
    password: "$2a$08$cUQ3uMdbQjlyDF/dgn5mNuEt9fLJZqq8TaT9aKabrFuG5wND3/mPO",
    role: "user",
    isEmailVerified: true,
    address: {
      type: "Point" as const,
      coordinates: [0, 0]
    }
  },
];

const settingsData = [
  {
    setting_title: "about us" as const,
    value: "We are a team dedicated to delivering the best digital experience for our users through our platform. KingMiles connects people and creates meaningful relationships through innovative features and a user-friendly interface.",
    queryField: "about" as const
  },
  {
    setting_title: "terms and conditions" as const,
    value: `These are the Terms and Conditions for using KingMiles platform:

1. ACCEPTANCE OF TERMS
By accessing and using KingMiles, you accept and agree to be bound by the terms and provision of this agreement.

2. USER CONDUCT
You agree to use KingMiles only for lawful purposes. You are responsible for all your activity on KingMiles.

3. ACCOUNT SECURITY
You are responsible for maintaining the security of your account and any content you post.

4. PRIVACY
Your use of KingMiles is also governed by our Privacy Policy.

5. PROHIBITED ACTIVITIES
- Harassment, abuse, or harm of another person
- Sharing explicit or violent content
- Spamming or soliciting money
- Impersonating others
- Using automated systems (bots)

6. TERMINATION
We reserve the right to terminate or suspend access to our service for violations of these terms.

7. MODIFICATIONS
We may modify these terms at any time. Continued use constitutes acceptance of modified terms.`,
    queryField: "terms" as const
  },
  {
    setting_title: "privacy policy" as const,
    value: `This is the Privacy Policy for KingMiles. We are committed to protecting your personal information and your right to privacy.

1. INFORMATION WE COLLECT
We collect information you provide directly to us, including:
- Name, email, and phone number
- Profile photos and personal information
- Location data
- Usage information and preferences

2. HOW WE USE YOUR INFORMATION
We use the information we collect to:
- Provide, maintain, and improve our services
- Create and maintain your account
- Match you with other users
- Send you technical notices and support messages
- Respond to your comments and questions

3. INFORMATION SHARING
We do not sell your personal information. We may share your information:
- With your consent
- To comply with legal obligations
- To protect our rights and safety

4. DATA SECURITY
We implement appropriate technical and organizational measures to protect your personal information.

5. YOUR RIGHTS
You have the right to:
- Access your personal information
- Correct inaccurate data
- Delete your account and data
- Opt-out of certain data collection

6. DATA RETENTION
We retain your personal information for as long as necessary to provide our services.

7. CONTACT US
If you have questions about this Privacy Policy, please contact us.`,
    queryField: "privacy" as const
  }
];

// --- Database Connection ---
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL as string);
    console.log("✅ Connected to MongoDB");
  } catch (err) {
    console.error("❌ Error connecting to MongoDB:", err);
    process.exit(1);
  }
};

// --- Seed Functions ---
const seedUsers = async () => {
  try {
    await userModel.deleteMany({});
    await userModel.insertMany(usersData);
    console.log("✅ Users seeded successfully!");
  } catch (err) {
    console.error("❌ Error seeding users:", err);
    throw err;
  }
};

const seedSettings = async () => {
  try {
    await SettingsModel.deleteMany({});
    await SettingsModel.insertMany(settingsData);
    console.log("✅ About Us, Terms and Conditions, and Privacy Policy seeded successfully!");
  } catch (err) {
    console.error("❌ Error seeding settings:", err);
    throw err;
  }
};

// --- Main Seeder ---
const seedDatabase = async () => {
  await connectDB();

  try {
    // Drop entire database before seeding
    await mongoose.connection.dropDatabase();
    console.log("✅ Database dropped successfully!");

    // Seed data
    await seedUsers();
    await seedSettings();

    console.log("🎉 Database seeding completed successfully!");
  } catch (err) {
    console.error("❌ Seeding failed:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
};

seedDatabase();

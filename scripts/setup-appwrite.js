// Appwrite Database Setup Script
// Run this script once to create the database and collections
// Usage: node scripts/setup-appwrite.js

const { Client, Databases, ID } = require("node-appwrite");
require("dotenv").config({ path: ".env.local" });

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);

const DATABASE_ID = "xworkout_db";

async function setup() {
  console.log("🚀 Setting up Appwrite database...\n");

  try {
    // Create Database
    console.log("Creating database...");
    try {
      await databases.create(DATABASE_ID, "XWorkout Database");
      console.log("✅ Database created");
    } catch (e) {
      if (e.code === 409) {
        console.log("ℹ️  Database already exists");
      } else {
        throw e;
      }
    }

    // Create Profiles Collection
    console.log("\nCreating profiles collection...");
    try {
      await databases.createCollection(DATABASE_ID, "profiles", "User Profiles");
      console.log("✅ Profiles collection created");

      // Add attributes
      await databases.createStringAttribute(DATABASE_ID, "profiles", "userId", 255, true);
      await databases.createIntegerAttribute(DATABASE_ID, "profiles", "age", false, 10, 100);
      await databases.createFloatAttribute(DATABASE_ID, "profiles", "weight", false, 20, 300);
      await databases.createFloatAttribute(DATABASE_ID, "profiles", "height", false, 100, 250);
      await databases.createStringAttribute(DATABASE_ID, "profiles", "gender", 20, false);
      await databases.createStringAttribute(DATABASE_ID, "profiles", "goal", 50, false);
      await databases.createStringAttribute(DATABASE_ID, "profiles", "fitnessLevel", 20, false);
      await databases.createStringAttribute(DATABASE_ID, "profiles", "workoutType", 20, false);
      await databases.createStringAttribute(DATABASE_ID, "profiles", "testResults", 1000, false);
      await databases.createBooleanAttribute(DATABASE_ID, "profiles", "completedOnboarding", false);
      await databases.createStringAttribute(DATABASE_ID, "profiles", "createdAt", 50, false);
      
      console.log("✅ Profile attributes created");

      // Wait for attributes to be ready
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create index on userId
      await databases.createIndex(DATABASE_ID, "profiles", "userId_idx", "key", ["userId"]);
      console.log("✅ Profile indexes created");
    } catch (e) {
      if (e.code === 409) {
        console.log("ℹ️  Profiles collection already exists");
      } else {
        console.error("Error creating profiles:", e.message);
      }
    }

    // Create Workouts Collection
    console.log("\nCreating workouts collection...");
    try {
      await databases.createCollection(DATABASE_ID, "workouts", "Workouts");
      console.log("✅ Workouts collection created");

      await databases.createStringAttribute(DATABASE_ID, "workouts", "userId", 255, true);
      await databases.createStringAttribute(DATABASE_ID, "workouts", "name", 255, false);
      await databases.createStringAttribute(DATABASE_ID, "workouts", "workoutType", 20, false);
      await databases.createStringAttribute(DATABASE_ID, "workouts", "exercises", 10000, false);
      await databases.createStringAttribute(DATABASE_ID, "workouts", "duration", 20, false);
      await databases.createStringAttribute(DATABASE_ID, "workouts", "calories", 20, false);
      await databases.createStringAttribute(DATABASE_ID, "workouts", "date", 50, false);
      
      console.log("✅ Workout attributes created");

      await new Promise(resolve => setTimeout(resolve, 2000));

      await databases.createIndex(DATABASE_ID, "workouts", "userId_idx", "key", ["userId"]);
      await databases.createIndex(DATABASE_ID, "workouts", "date_idx", "key", ["date"]);
      console.log("✅ Workout indexes created");
    } catch (e) {
      if (e.code === 409) {
        console.log("ℹ️  Workouts collection already exists");
      } else {
        console.error("Error creating workouts:", e.message);
      }
    }

    // Create Workout Logs Collection
    console.log("\nCreating workout_logs collection...");
    try {
      await databases.createCollection(DATABASE_ID, "workout_logs", "Workout Logs");
      console.log("✅ Workout logs collection created");

      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "userId", 255, true);
      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "title", 255, false);
      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "transcript", 5000, false);
      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "exercises", 10000, false);
      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "workoutId", 255, false);
      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "completedExercises", 5000, false);
      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "date", 50, false);
      await databases.createStringAttribute(DATABASE_ID, "workout_logs", "source", 20, false);
      
      console.log("✅ Workout log attributes created");

      await new Promise(resolve => setTimeout(resolve, 2000));

      await databases.createIndex(DATABASE_ID, "workout_logs", "userId_idx", "key", ["userId"]);
      await databases.createIndex(DATABASE_ID, "workout_logs", "date_idx", "key", ["date"]);
      console.log("✅ Workout log indexes created");
    } catch (e) {
      if (e.code === 409) {
        console.log("ℹ️  Workout logs collection already exists");
      } else {
        console.error("Error creating workout_logs:", e.message);
      }
    }

    console.log("\n🎉 Setup complete! You can now run the app.");

  } catch (error) {
    console.error("❌ Setup failed:", error);
    process.exit(1);
  }
}

setup();

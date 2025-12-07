import { Client, Databases, ID, Query } from "node-appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);

const DATABASE_ID = "xworkout_db";
const PROFILES_COLLECTION = "profiles";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return Response.json({ error: "User ID required" }, { status: 400 });
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      PROFILES_COLLECTION,
      [Query.equal("userId", userId)]
    );

    if (response.documents.length === 0) {
      return Response.json({ profile: null });
    }

    return Response.json({ profile: response.documents[0] });
  } catch (error) {
    console.error("Error fetching profile:", error);
    // If collection doesn't exist, return null
    if (error.code === 404) {
      return Response.json({ profile: null });
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, age, weight, height, gender, goal, fitnessLevel, workoutType, testResults, completedOnboarding } = body;

    // Create the profile document
    const profile = await databases.createDocument(
      DATABASE_ID,
      PROFILES_COLLECTION,
      ID.unique(),
      {
        userId,
        age: parseInt(age),
        weight: parseFloat(weight),
        height: parseFloat(height),
        gender,
        goal,
        fitnessLevel,
        workoutType,
        testResults: JSON.stringify(testResults),
        completedOnboarding,
        createdAt: new Date().toISOString(),
      }
    );

    return Response.json({ profile });
  } catch (error) {
    console.error("Error creating profile:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

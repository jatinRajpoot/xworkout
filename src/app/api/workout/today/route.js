import { Client, Databases, ID, Query } from "node-appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = "xworkout_db";
const WORKOUTS_COLLECTION = "workouts";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const workoutType = searchParams.get("workoutType");

    if (!userId) {
      return Response.json({ error: "User ID required" }, { status: 400 });
    }

    // Get today's date range
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const queries = [
      Query.equal("userId", userId),
      Query.greaterThanEqual("date", today.toISOString()),
      Query.lessThan("date", tomorrow.toISOString()),
    ];

    if (workoutType) {
      queries.push(Query.equal("workoutType", workoutType));
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      WORKOUTS_COLLECTION,
      queries
    );

    if (response.documents.length === 0) {
      return Response.json({ workout: null });
    }

    const workout = response.documents[0];
    // Parse exercises JSON
    if (workout.exercises && typeof workout.exercises === "string") {
      workout.exercises = JSON.parse(workout.exercises);
    }

    return Response.json({ workout });
  } catch (error) {
    console.error("Error fetching today's workout:", error);
    if (error.code === 404) {
      return Response.json({ workout: null });
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
}

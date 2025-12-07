import { Client, Databases, ID } from "node-appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = "xworkout_db";
const LOGS_COLLECTION = "workout_logs";

export async function POST(request) {
  try {
    const { userId, workoutId, completedExercises, date } = await request.json();

    if (!userId) {
      return Response.json({ error: "User ID required" }, { status: 400 });
    }

    const log = await databases.createDocument(
      DATABASE_ID,
      LOGS_COLLECTION,
      ID.unique(),
      {
        userId,
        title: "Completed Workout",
        workoutId: workoutId || "",
        completedExercises: JSON.stringify(completedExercises || []),
        exercises: JSON.stringify([]),
        date: date || new Date().toISOString(),
        source: "planned",
        transcript: "",
      }
    );

    return Response.json({ success: true, log });
  } catch (error) {
    console.error("Error completing workout:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

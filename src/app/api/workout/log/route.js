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
    const { userId, transcript, exercises, date } = await request.json();

    if (!userId) {
      return Response.json({ error: "User ID required" }, { status: 400 });
    }

    // Generate a title from exercises
    const title = exercises && exercises.length > 0
      ? `${exercises[0].name}${exercises.length > 1 ? ` + ${exercises.length - 1} more` : ""}`
      : "Voice Workout Log";

    const log = await databases.createDocument(
      DATABASE_ID,
      LOGS_COLLECTION,
      ID.unique(),
      {
        userId,
        title,
        transcript: transcript || "",
        exercises: JSON.stringify(exercises || []),
        date: date || new Date().toISOString(),
        source: "voice",
      }
    );

    return Response.json({ 
      log: {
        ...log,
        exercises: exercises || [],
      }
    });
  } catch (error) {
    console.error("Error saving log:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

import { Client, Databases, ID, Query } from "node-appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = "xworkout_db";
const LOGS_COLLECTION = "workout_logs";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return Response.json({ error: "User ID required" }, { status: 400 });
    }

    const response = await databases.listDocuments(
      DATABASE_ID,
      LOGS_COLLECTION,
      [
        Query.equal("userId", userId),
        Query.orderDesc("date"),
        Query.limit(50),
      ]
    );

    const logs = response.documents.map(log => ({
      ...log,
      exercises: log.exercises ? JSON.parse(log.exercises) : [],
    }));

    return Response.json({ logs });
  } catch (error) {
    console.error("Error fetching logs:", error);
    if (error.code === 404) {
      return Response.json({ logs: [] });
    }
    return Response.json({ error: error.message }, { status: 500 });
  }
}

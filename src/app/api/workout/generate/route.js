import OpenAI from "openai";
import { Client, Databases, ID, Query } from "node-appwrite";

const openai = new OpenAI({
  baseURL: process.env.AZURE_ENDPOINT,
  apiKey: process.env.AZURE_API_KEY,
});

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const DATABASE_ID = "xworkout_db";
const WORKOUTS_COLLECTION = "workouts";

const WORKOUT_TEMPLATES = {
  home: {
    beginner: [
      { name: "Jumping Jacks", sets: 3, reps: 15, instructions: "Jump with feet apart and arms overhead, then return", targetMuscles: ["Full Body", "Cardio"] },
      { name: "Wall Push-ups", sets: 3, reps: 10, instructions: "Stand facing wall, place hands on wall at shoulder height, push", targetMuscles: ["Chest", "Triceps"] },
      { name: "Bodyweight Squats", sets: 3, reps: 12, instructions: "Stand feet shoulder-width, lower until thighs parallel to floor", targetMuscles: ["Quadriceps", "Glutes"] },
      { name: "Plank", sets: 3, duration: "20 seconds", instructions: "Hold push-up position with straight body", targetMuscles: ["Core", "Shoulders"] },
      { name: "Lunges", sets: 2, reps: 10, instructions: "Step forward, lower until both knees at 90 degrees", targetMuscles: ["Quadriceps", "Glutes"] },
    ],
    intermediate: [
      { name: "Burpees", sets: 3, reps: 10, instructions: "Squat, kick back to plank, push-up, jump up", targetMuscles: ["Full Body"] },
      { name: "Push-ups", sets: 4, reps: 15, instructions: "Standard push-up with hands shoulder-width apart", targetMuscles: ["Chest", "Triceps", "Core"] },
      { name: "Jump Squats", sets: 3, reps: 15, instructions: "Squat down then explosively jump up", targetMuscles: ["Quadriceps", "Glutes", "Calves"] },
      { name: "Mountain Climbers", sets: 3, reps: 20, instructions: "In plank position, alternate bringing knees to chest", targetMuscles: ["Core", "Cardio"] },
      { name: "Plank", sets: 3, duration: "45 seconds", instructions: "Hold push-up position with straight body", targetMuscles: ["Core"] },
    ],
    advanced: [
      { name: "Burpee with Push-up", sets: 4, reps: 15, instructions: "Full burpee with push-up at bottom", targetMuscles: ["Full Body"] },
      { name: "Diamond Push-ups", sets: 4, reps: 12, instructions: "Push-ups with hands forming diamond shape", targetMuscles: ["Triceps", "Chest"] },
      { name: "Pistol Squats", sets: 3, reps: 8, instructions: "Single leg squat with other leg extended", targetMuscles: ["Quadriceps", "Balance"] },
      { name: "Handstand Hold", sets: 3, duration: "30 seconds", instructions: "Hold handstand against wall", targetMuscles: ["Shoulders", "Core"] },
      { name: "L-Sit", sets: 3, duration: "20 seconds", instructions: "Support body on hands with legs extended", targetMuscles: ["Core", "Triceps"] },
    ],
  },
  gym: {
    beginner: [
      { name: "Treadmill Walk", sets: 1, duration: "10 minutes", instructions: "Walk at moderate pace for warm-up", targetMuscles: ["Cardio"] },
      { name: "Machine Chest Press", sets: 3, reps: 12, instructions: "Push handles forward, control return", targetMuscles: ["Chest", "Triceps"] },
      { name: "Lat Pulldown", sets: 3, reps: 12, instructions: "Pull bar to chest, squeeze shoulder blades", targetMuscles: ["Back", "Biceps"] },
      { name: "Leg Press", sets: 3, reps: 12, instructions: "Push platform away, don't lock knees", targetMuscles: ["Quadriceps", "Glutes"] },
      { name: "Cable Crunches", sets: 3, reps: 15, instructions: "Kneel and crunch down bringing elbows to knees", targetMuscles: ["Core"] },
    ],
    intermediate: [
      { name: "Barbell Bench Press", sets: 4, reps: 10, instructions: "Lower bar to chest, press up", targetMuscles: ["Chest", "Triceps"] },
      { name: "Barbell Rows", sets: 4, reps: 10, instructions: "Bend over, pull bar to lower chest", targetMuscles: ["Back", "Biceps"] },
      { name: "Squats", sets: 4, reps: 10, instructions: "Bar on upper back, squat to parallel", targetMuscles: ["Quadriceps", "Glutes"] },
      { name: "Overhead Press", sets: 3, reps: 10, instructions: "Press bar overhead from shoulders", targetMuscles: ["Shoulders", "Triceps"] },
      { name: "Romanian Deadlift", sets: 3, reps: 12, instructions: "Hinge at hips, lower bar along legs", targetMuscles: ["Hamstrings", "Glutes"] },
    ],
    advanced: [
      { name: "Deadlifts", sets: 5, reps: 5, instructions: "Lift bar from floor with flat back", targetMuscles: ["Full Body", "Back"] },
      { name: "Weighted Pull-ups", sets: 4, reps: 8, instructions: "Pull-ups with added weight", targetMuscles: ["Back", "Biceps"] },
      { name: "Front Squats", sets: 4, reps: 8, instructions: "Bar on front delts, squat deep", targetMuscles: ["Quadriceps", "Core"] },
      { name: "Incline Dumbbell Press", sets: 4, reps: 10, instructions: "Press dumbbells on incline bench", targetMuscles: ["Upper Chest", "Shoulders"] },
      { name: "Barbell Hip Thrust", sets: 4, reps: 12, instructions: "Back on bench, thrust hips up with bar", targetMuscles: ["Glutes", "Hamstrings"] },
    ],
  },
  park: {
    beginner: [
      { name: "Walking", sets: 1, duration: "10 minutes", instructions: "Brisk walk around the park", targetMuscles: ["Cardio"] },
      { name: "Bench Push-ups", sets: 3, reps: 12, instructions: "Push-ups with hands on bench", targetMuscles: ["Chest", "Triceps"] },
      { name: "Step-ups", sets: 3, reps: 10, instructions: "Step up onto bench, alternate legs", targetMuscles: ["Quadriceps", "Glutes"] },
      { name: "Bench Dips", sets: 3, reps: 10, instructions: "Dips using bench behind you", targetMuscles: ["Triceps"] },
      { name: "Walking Lunges", sets: 2, reps: 12, instructions: "Lunge forward, alternate legs", targetMuscles: ["Quadriceps", "Glutes"] },
    ],
    intermediate: [
      { name: "Running", sets: 1, duration: "15 minutes", instructions: "Jog around the park at moderate pace", targetMuscles: ["Cardio"] },
      { name: "Pull-ups", sets: 4, reps: 8, instructions: "Pull up to bar until chin over", targetMuscles: ["Back", "Biceps"] },
      { name: "Dips on Bars", sets: 3, reps: 12, instructions: "Lower and push up on parallel bars", targetMuscles: ["Chest", "Triceps"] },
      { name: "Box Jumps", sets: 3, reps: 10, instructions: "Jump onto bench, step down", targetMuscles: ["Legs", "Explosiveness"] },
      { name: "Hanging Leg Raises", sets: 3, reps: 12, instructions: "Hang from bar, raise legs", targetMuscles: ["Core"] },
    ],
    advanced: [
      { name: "Sprint Intervals", sets: 8, duration: "30 seconds sprint, 30 seconds rest", instructions: "All-out sprints with rest", targetMuscles: ["Cardio", "Legs"] },
      { name: "Muscle-ups", sets: 3, reps: 5, instructions: "Pull-up transitioning to dip on bar", targetMuscles: ["Full Upper Body"] },
      { name: "Pistol Squats", sets: 3, reps: 8, instructions: "Single leg squat on bench", targetMuscles: ["Legs", "Balance"] },
      { name: "Archer Pull-ups", sets: 3, reps: 6, instructions: "Pull-up to one side, alternate", targetMuscles: ["Back", "Biceps"] },
      { name: "Planche Leans", sets: 3, duration: "15 seconds", instructions: "Lean forward in push-up position", targetMuscles: ["Shoulders", "Core"] },
    ],
  },
};

export async function POST(request) {
  try {
    const { userId, profile, workoutType } = await request.json();

    const fitnessLevel = profile?.fitnessLevel || "beginner";
    const goal = profile?.goal || "stay_fit";
    const location = workoutType || profile?.workoutType || "home";

    // Get base template
    let exercises = WORKOUT_TEMPLATES[location]?.[fitnessLevel] || WORKOUT_TEMPLATES.home.beginner;

    // Customize with AI based on user's goal
    try {
      const completion = await openai.chat.completions.create({
        model: process.env.DEPLOYMENT_NAME || "gpt-oss-120b-2",
        messages: [
          {
            role: "system",
            content: `You are a fitness expert. Customize this workout for someone with these stats:
- Age: ${profile?.age || 25}
- Weight: ${profile?.weight || 70}kg
- Height: ${profile?.height || 170}cm
- Goal: ${goal}
- Fitness Level: ${fitnessLevel}
- Workout Location: ${location}

Modify the given exercises to better suit their goal. You can adjust reps, sets, duration, or swap exercises.
Return a JSON array of exercises with: name, sets, reps (or duration), instructions, targetMuscles array.
Keep it to 5-6 exercises.`
          },
          {
            role: "user",
            content: `Base workout: ${JSON.stringify(exercises)}\n\nCustomize for goal: ${goal}`
          }
        ],
        temperature: 0.5,
      });

      const content = completion.choices[0].message.content;
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const customized = JSON.parse(jsonMatch[0]);
        if (customized.length > 0) {
          exercises = customized;
        }
      }
    } catch (aiError) {
      console.error("AI customization error, using template:", aiError);
    }

    // Add IDs to exercises
    exercises = exercises.map((ex, i) => ({ ...ex, id: i }));

    const workout = {
      userId,
      name: `${location.charAt(0).toUpperCase() + location.slice(1)} Workout`,
      workoutType: location,
      exercises,
      duration: "30",
      calories: fitnessLevel === "beginner" ? "150" : fitnessLevel === "intermediate" ? "250" : "350",
      date: new Date().toISOString(),
    };

    // Save to database
    try {
      const saved = await databases.createDocument(
        DATABASE_ID,
        WORKOUTS_COLLECTION,
        ID.unique(),
        {
          ...workout,
          exercises: JSON.stringify(exercises),
        }
      );
      workout.$id = saved.$id;
    } catch (dbError) {
      console.error("DB save error:", dbError);
      // Continue without saving - workout still works
    }

    return Response.json({ workout });
  } catch (error) {
    console.error("Generate workout error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

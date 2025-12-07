import OpenAI from "openai";

const openai = new OpenAI({
  baseURL: process.env.AZURE_ENDPOINT,
  apiKey: process.env.AZURE_API_KEY,
});

export async function POST(request) {
  try {
    const { transcript, userId, profile } = await request.json();

    if (!transcript) {
      return Response.json({ error: "Transcript required" }, { status: 400 });
    }

    const systemPrompt = `You are a fitness assistant that extracts exercise information from voice transcriptions.
The user may speak in Hindi, English, or a mix of both (Hinglish).

Parse the transcript and extract exercises mentioned. For each exercise, identify:
- name: The exercise name in English
- reps: Number of repetitions (if mentioned)
- sets: Number of sets (if mentioned)
- duration: Duration like "30 seconds" or "1 minute" (if mentioned)
- weight: Weight used (if mentioned)

Common Hindi workout terms:
- "pushup" or "पुशअप" = Push-ups
- "squat" or "स्क्वाट" = Squats
- "plank" or "प्लैंक" = Plank
- "दौड़" or "running" = Running
- "बार" or "baar" = times/reps
- "सेट" or "set" = sets

Return ONLY a valid JSON array of exercises. Example:
[
  {"name": "Push-ups", "reps": 20, "sets": 3},
  {"name": "Squats", "reps": 15, "sets": 3},
  {"name": "Plank", "duration": "60 seconds"}
]

If no exercises can be identified, return an empty array: []`;

    const completion = await openai.chat.completions.create({
      model: process.env.DEPLOYMENT_NAME || "gpt-oss-120b-2",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Parse this workout transcript: "${transcript}"` }
      ],
      temperature: 0.3,
    });

    let exercises = [];
    try {
      const content = completion.choices[0].message.content;
      // Extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        exercises = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error("Error parsing AI response:", parseError);
      exercises = [];
    }

    return Response.json({ exercises });
  } catch (error) {
    console.error("Parse error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

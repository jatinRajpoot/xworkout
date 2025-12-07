import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio");

    if (!audioFile) {
      return Response.json({ error: "Audio file required" }, { status: 400 });
    }

    // Convert to buffer for Groq
    const buffer = Buffer.from(await audioFile.arrayBuffer());
    
    // Create a File object for Groq SDK
    const file = new File([buffer], "audio.webm", { type: audioFile.type });

    const transcription = await groq.audio.transcriptions.create({
      file: file,
      model: "whisper-large-v3-turbo",
      temperature: 0,
      response_format: "verbose_json",
    });

    return Response.json({ 
      transcript: transcription.text,
      language: transcription.language,
      duration: transcription.duration,
    });
  } catch (error) {
    console.error("Transcription error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

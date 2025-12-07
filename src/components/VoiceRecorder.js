"use client";

import { useState, useRef, useEffect } from "react";
import { Mic, Square, Send, Loader2, CheckCircle, AlertCircle } from "lucide-react";

export default function VoiceRecorder({ userId, onLogSaved, profile }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [parsedExercises, setParsedExercises] = useState([]);
  const [status, setStatus] = useState("idle"); // idle, recording, processing, success, error
  const [errorMessage, setErrorMessage] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4"
      });
      
      chunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { 
          type: mediaRecorderRef.current.mimeType 
        });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setStatus("recording");
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error("Error accessing microphone:", error);
      setErrorMessage("Could not access microphone. Please grant permission.");
      setStatus("error");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  }

  async function processAudio() {
    if (!audioBlob) return;

    setProcessing(true);
    setStatus("processing");
    setErrorMessage("");

    try {
      // Create form data for audio upload
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");
      formData.append("userId", userId);

      // Send to transcription API
      const transcribeResponse = await fetch("/api/voice/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!transcribeResponse.ok) {
        throw new Error("Failed to transcribe audio");
      }

      const transcribeData = await transcribeResponse.json();
      setTranscript(transcribeData.transcript);

      // Parse exercises from transcript using AI
      const parseResponse = await fetch("/api/voice/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: transcribeData.transcript,
          userId,
          profile,
        }),
      });

      if (!parseResponse.ok) {
        throw new Error("Failed to parse exercises");
      }

      const parseData = await parseResponse.json();
      setParsedExercises(parseData.exercises);
      setStatus("success");

    } catch (error) {
      console.error("Error processing audio:", error);
      setErrorMessage(error.message || "Failed to process audio");
      setStatus("error");
    } finally {
      setProcessing(false);
    }
  }

  async function saveWorkoutLog() {
    setProcessing(true);
    try {
      const response = await fetch("/api/workout/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          transcript,
          exercises: parsedExercises,
          date: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        onLogSaved(data.log);
        resetState();
      }
    } catch (error) {
      console.error("Error saving log:", error);
      setErrorMessage("Failed to save workout log");
    } finally {
      setProcessing(false);
    }
  }

  function resetState() {
    setAudioBlob(null);
    setAudioUrl(null);
    setTranscript("");
    setParsedExercises([]);
    setStatus("idle");
    setErrorMessage("");
    setRecordingTime(0);
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-[#1d1d1f] mb-2">Record Workout</h2>
        <p className="text-[#86868b]">
          Speak about your workout in any language (Hindi, English, etc.)
        </p>
      </div>

      {/* Recording Interface */}
      <div className="bg-white rounded-3xl p-8 text-center">
        {/* Voice Button */}
        <button
          onClick={isRecording ? stopRecording : startRecording}
          disabled={processing}
          className={`voice-btn mx-auto mb-6 ${isRecording ? "recording" : ""}`}
        >
          {isRecording ? (
            <Square className="w-8 h-8" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
        </button>

        {/* Status Text */}
        {status === "idle" && (
          <p className="text-[#86868b]">Tap to start recording</p>
        )}
        
        {status === "recording" && (
          <div>
            <p className="text-[#ff3b30] font-semibold mb-2">Recording...</p>
            <p className="text-2xl font-mono text-[#1d1d1f]">{formatTime(recordingTime)}</p>
            <div className="flex justify-center gap-1 mt-4">
              {[...Array(5)].map((_, i) => (
                <div 
                  key={i}
                  className="w-1 bg-[#ff3b30] rounded-full animate-recording"
                  style={{ 
                    height: `${20 + Math.random() * 20}px`,
                    animationDelay: `${i * 0.1}s` 
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {status === "processing" && (
          <div className="flex items-center justify-center gap-3 text-[#007aff]">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Processing your recording...</span>
          </div>
        )}

        {status === "error" && (
          <div className="flex items-center justify-center gap-2 text-[#ff3b30]">
            <AlertCircle className="w-5 h-5" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Audio Preview */}
      {audioUrl && !processing && status !== "success" && (
        <div className="bg-white rounded-2xl p-4">
          <p className="text-sm text-[#86868b] mb-3">Preview</p>
          <audio src={audioUrl} controls className="w-full mb-4" />
          <div className="flex gap-3">
            <button onClick={resetState} className="btn-secondary flex-1">
              Discard
            </button>
            <button onClick={processAudio} className="btn-primary flex-1">
              Process Recording
            </button>
          </div>
        </div>
      )}

      {/* Transcript & Parsed Exercises */}
      {status === "success" && (
        <div className="space-y-4">
          {/* Transcript */}
          <div className="bg-white rounded-2xl p-4">
            <p className="text-sm text-[#86868b] mb-2">What you said:</p>
            <p className="text-[#1d1d1f] italic">&quot;{transcript}&quot;</p>
          </div>

          {/* Parsed Exercises */}
          <div className="bg-white rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-5 h-5 text-[#34c759]" />
              <p className="font-semibold text-[#1d1d1f]">Detected Exercises</p>
            </div>
            
            {parsedExercises.length > 0 ? (
              <div className="space-y-3">
                {parsedExercises.map((exercise, index) => (
                  <div key={index} className="flex items-center justify-between py-2 border-b border-[#f5f5f7] last:border-0">
                    <span className="font-medium text-[#1d1d1f]">{exercise.name}</span>
                    <span className="text-[#86868b]">
                      {exercise.reps && `${exercise.reps} reps`}
                      {exercise.sets && ` × ${exercise.sets} sets`}
                      {exercise.duration && `${exercise.duration}`}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#86868b]">No specific exercises detected</p>
            )}
          </div>

          {/* Save Button */}
          <div className="flex gap-3">
            <button onClick={resetState} className="btn-secondary flex-1">
              Start Over
            </button>
            <button 
              onClick={saveWorkoutLog} 
              disabled={processing}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {processing ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Save Workout
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-blue-50 rounded-2xl p-4">
        <h3 className="font-semibold text-[#007aff] mb-2">💡 Recording Tips</h3>
        <ul className="text-sm text-[#1d1d1f] space-y-1">
          <li>• Speak clearly about exercises you completed</li>
          <li>• Mention the number of reps and sets</li>
          <li>• You can speak in Hindi or English</li>
          <li>• Example: &quot;Maine 20 pushups kiye aur 30 squats&quot;</li>
        </ul>
      </div>
    </div>
  );
}

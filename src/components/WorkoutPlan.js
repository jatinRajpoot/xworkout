"use client";

import { useState } from "react";
import { CheckCircle, Circle, Clock, Flame, ChevronDown, ChevronUp } from "lucide-react";

export default function WorkoutPlan({ workout, userId, onComplete }) {
  const [expandedExercise, setExpandedExercise] = useState(null);
  const [completedExercises, setCompletedExercises] = useState([]);
  const [saving, setSaving] = useState(false);

  function toggleExercise(exerciseId) {
    setExpandedExercise(expandedExercise === exerciseId ? null : exerciseId);
  }

  function toggleCompleted(exerciseId) {
    setCompletedExercises(prev => 
      prev.includes(exerciseId) 
        ? prev.filter(id => id !== exerciseId)
        : [...prev, exerciseId]
    );
  }

  async function completeWorkout() {
    setSaving(true);
    try {
      const response = await fetch("/api/workout/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          workoutId: workout.$id || workout.id,
          completedExercises,
          date: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        onComplete();
      }
    } catch (error) {
      console.error("Error completing workout:", error);
    } finally {
      setSaving(false);
    }
  }

  const progress = workout.exercises 
    ? (completedExercises.length / workout.exercises.length) * 100 
    : 0;

  return (
    <div className="bg-white rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-gradient-to-r from-[#007aff] to-[#5856d6]">
        <h3 className="text-xl font-bold text-white mb-1">{workout.name || "Today's Workout"}</h3>
        <div className="flex items-center gap-4 text-white/80 text-sm">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {workout.duration || "30"} min
          </span>
          <span className="flex items-center gap-1">
            <Flame className="w-4 h-4" />
            {workout.calories || "200"} cal
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#86868b]">Progress</span>
          <span className="text-sm font-medium text-[#007aff]">{Math.round(progress)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Exercise List */}
      <div className="p-4 space-y-3">
        {workout.exercises?.map((exercise, index) => (
          <div 
            key={exercise.id || index}
            className={`rounded-xl border-2 transition-all ${
              completedExercises.includes(exercise.id || index)
                ? "border-[#34c759] bg-green-50"
                : "border-[#d2d2d7]"
            }`}
          >
            {/* Exercise Header */}
            <div 
              className="p-3 flex items-center gap-3 cursor-pointer"
              onClick={() => toggleExercise(exercise.id || index)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCompleted(exercise.id || index);
                }}
                className="flex-shrink-0"
              >
                {completedExercises.includes(exercise.id || index) ? (
                  <CheckCircle className="w-6 h-6 text-[#34c759]" />
                ) : (
                  <Circle className="w-6 h-6 text-[#d2d2d7]" />
                )}
              </button>
              
              <div className="flex-1">
                <p className={`font-medium ${
                  completedExercises.includes(exercise.id || index)
                    ? "text-[#34c759] line-through"
                    : "text-[#1d1d1f]"
                }`}>
                  {exercise.name}
                </p>
                <p className="text-sm text-[#86868b]">
                  {exercise.sets && `${exercise.sets} sets`}
                  {exercise.reps && ` × ${exercise.reps} reps`}
                  {exercise.duration && exercise.duration}
                </p>
              </div>

              {expandedExercise === (exercise.id || index) ? (
                <ChevronUp className="w-5 h-5 text-[#86868b]" />
              ) : (
                <ChevronDown className="w-5 h-5 text-[#86868b]" />
              )}
            </div>

            {/* Exercise Details */}
            {expandedExercise === (exercise.id || index) && (
              <div className="px-4 pb-4 pt-2 border-t border-[#f5f5f7] animate-fade-in">
                {exercise.instructions && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-[#86868b] uppercase mb-1">Instructions</p>
                    <p className="text-sm text-[#1d1d1f]">{exercise.instructions}</p>
                  </div>
                )}
                {exercise.targetMuscles && (
                  <div>
                    <p className="text-xs font-semibold text-[#86868b] uppercase mb-1">Target Muscles</p>
                    <div className="flex flex-wrap gap-2">
                      {exercise.targetMuscles.map((muscle, i) => (
                        <span 
                          key={i}
                          className="px-2 py-1 bg-[#f5f5f7] rounded-full text-xs text-[#1d1d1f]"
                        >
                          {muscle}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Complete Button */}
      {completedExercises.length === workout.exercises?.length && (
        <div className="p-4 border-t border-[#f5f5f7]">
          <button
            onClick={completeWorkout}
            disabled={saving}
            className="btn-primary flex items-center justify-center gap-2"
          >
            {saving ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Complete Workout
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

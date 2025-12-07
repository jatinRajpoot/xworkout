"use client";

import { useState } from "react";
import { ChevronRight, ChevronLeft, Target, Scale, Ruler, Calendar, CheckCircle2 } from "lucide-react";

const GOALS = [
  { id: "lose_weight", label: "Lose Weight", emoji: "🏃" },
  { id: "build_muscle", label: "Build Muscle", emoji: "💪" },
  { id: "stay_fit", label: "Stay Fit", emoji: "🧘" },
  { id: "gain_strength", label: "Gain Strength", emoji: "🏋️" },
  { id: "improve_endurance", label: "Improve Endurance", emoji: "🚴" },
  { id: "flexibility", label: "Improve Flexibility", emoji: "🤸" },
];

const FITNESS_LEVELS = [
  { id: "beginner", label: "Beginner", description: "New to fitness" },
  { id: "intermediate", label: "Intermediate", description: "Some experience" },
  { id: "advanced", label: "Advanced", description: "Regular training" },
];

const INITIAL_TESTS = [
  { id: "pushups", name: "Push-ups", instruction: "Do as many push-ups as you can in one set", unit: "reps" },
  { id: "squats", name: "Squats", instruction: "Do as many bodyweight squats as you can in one set", unit: "reps" },
  { id: "plank", name: "Plank Hold", instruction: "Hold a plank position as long as you can", unit: "seconds" },
];

export default function OnboardingFlow({ user, onComplete }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    age: "",
    weight: "",
    height: "",
    gender: "",
    goal: "",
    fitnessLevel: "",
    workoutType: "",
    testResults: {
      pushups: "",
      squats: "",
      plank: "",
    },
  });

  const totalSteps = 5;

  async function handleComplete() {
    setLoading(true);
    try {
      const response = await fetch("/api/user/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.$id,
          ...formData,
          completedOnboarding: true,
          createdAt: new Date().toISOString(),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        onComplete(data.profile);
      }
    } catch (error) {
      console.error("Error saving profile:", error);
    } finally {
      setLoading(false);
    }
  }

  function nextStep() {
    if (step < totalSteps) setStep(step + 1);
    else handleComplete();
  }

  function prevStep() {
    if (step > 1) setStep(step - 1);
  }

  function canProceed() {
    switch (step) {
      case 1:
        return formData.age && formData.gender;
      case 2:
        return formData.weight && formData.height;
      case 3:
        return formData.goal;
      case 4:
        return formData.fitnessLevel && formData.workoutType;
      case 5:
        return Object.values(formData.testResults).every(v => v);
      default:
        return true;
    }
  }

  return (
    <div className="min-h-screen bg-white flex flex-col safe-area-top safe-area-bottom">
      {/* Progress Bar */}
      <div className="px-6 pt-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-[#86868b]">Step {step} of {totalSteps}</span>
          <span className="text-sm font-medium text-[#007aff]">{Math.round((step / totalSteps) * 100)}%</span>
        </div>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${(step / totalSteps) * 100}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 py-8 max-w-md mx-auto w-full">
        {step === 1 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-[#1d1d1f] mb-2">Welcome, {user.name}! 👋</h2>
            <p className="text-[#86868b] mb-8">Let&apos;s start with some basic info</p>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] mb-2">
                  <Calendar className="inline w-4 h-4 mr-2" />
                  Age
                </label>
                <input
                  type="number"
                  placeholder="Enter your age"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="input-field"
                  min="10"
                  max="100"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] mb-3">Gender</label>
                <div className="grid grid-cols-3 gap-3">
                  {["Male", "Female", "Other"].map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setFormData({ ...formData, gender: g.toLowerCase() })}
                      className={`py-3 px-4 rounded-xl border-2 transition-all ${
                        formData.gender === g.toLowerCase()
                          ? "border-[#007aff] bg-blue-50 text-[#007aff]"
                          : "border-[#d2d2d7] text-[#1d1d1f]"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-[#1d1d1f] mb-2">Body Measurements 📏</h2>
            <p className="text-[#86868b] mb-8">Help us personalize your workout plan</p>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] mb-2">
                  <Scale className="inline w-4 h-4 mr-2" />
                  Weight (kg)
                </label>
                <input
                  type="number"
                  placeholder="Enter your weight"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  className="input-field"
                  min="20"
                  max="300"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] mb-2">
                  <Ruler className="inline w-4 h-4 mr-2" />
                  Height (cm)
                </label>
                <input
                  type="number"
                  placeholder="Enter your height"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  className="input-field"
                  min="100"
                  max="250"
                />
              </div>

              {formData.weight && formData.height && (
                <div className="bg-[#f5f5f7] rounded-2xl p-4 animate-fade-in">
                  <p className="text-sm text-[#86868b]">Your BMI</p>
                  <p className="text-3xl font-bold text-[#1d1d1f]">
                    {(formData.weight / Math.pow(formData.height / 100, 2)).toFixed(1)}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-[#1d1d1f] mb-2">What&apos;s your goal? 🎯</h2>
            <p className="text-[#86868b] mb-8">Select your primary fitness goal</p>

            <div className="grid grid-cols-2 gap-3">
              {GOALS.map((goal) => (
                <button
                  key={goal.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, goal: goal.id })}
                  className={`p-4 rounded-2xl border-2 text-left transition-all ${
                    formData.goal === goal.id
                      ? "border-[#007aff] bg-blue-50"
                      : "border-[#d2d2d7]"
                  }`}
                >
                  <span className="text-2xl mb-2 block">{goal.emoji}</span>
                  <span className={`font-medium ${
                    formData.goal === goal.id ? "text-[#007aff]" : "text-[#1d1d1f]"
                  }`}>
                    {goal.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-[#1d1d1f] mb-2">Fitness Setup 🏋️</h2>
            <p className="text-[#86868b] mb-8">Tell us about your experience</p>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] mb-3">Fitness Level</label>
                <div className="space-y-3">
                  {FITNESS_LEVELS.map((level) => (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, fitnessLevel: level.id })}
                      className={`w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center justify-between ${
                        formData.fitnessLevel === level.id
                          ? "border-[#007aff] bg-blue-50"
                          : "border-[#d2d2d7]"
                      }`}
                    >
                      <div>
                        <p className={`font-medium ${
                          formData.fitnessLevel === level.id ? "text-[#007aff]" : "text-[#1d1d1f]"
                        }`}>
                          {level.label}
                        </p>
                        <p className="text-sm text-[#86868b]">{level.description}</p>
                      </div>
                      {formData.fitnessLevel === level.id && (
                        <CheckCircle2 className="w-6 h-6 text-[#007aff]" />
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1d1d1f] mb-3">Preferred Workout Location</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: "home", label: "Home", emoji: "🏠" },
                    { id: "gym", label: "Gym", emoji: "🏋️" },
                    { id: "park", label: "Park", emoji: "🌳" },
                  ].map((type) => (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, workoutType: type.id })}
                      className={`p-4 rounded-2xl border-2 transition-all ${
                        formData.workoutType === type.id
                          ? "border-[#007aff] bg-blue-50"
                          : "border-[#d2d2d7]"
                      }`}
                    >
                      <span className="text-2xl block mb-1">{type.emoji}</span>
                      <span className={`text-sm font-medium ${
                        formData.workoutType === type.id ? "text-[#007aff]" : "text-[#1d1d1f]"
                      }`}>
                        {type.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="animate-fade-in">
            <h2 className="text-2xl font-bold text-[#1d1d1f] mb-2">Initial Fitness Test 💪</h2>
            <p className="text-[#86868b] mb-8">Let&apos;s assess your current fitness level</p>

            <div className="space-y-6">
              {INITIAL_TESTS.map((test) => (
                <div key={test.id} className="bg-[#f5f5f7] rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-[#1d1d1f]">{test.name}</h3>
                    <span className="text-xs text-[#86868b] bg-white px-2 py-1 rounded-full">
                      {test.unit}
                    </span>
                  </div>
                  <p className="text-sm text-[#86868b] mb-3">{test.instruction}</p>
                  <input
                    type="number"
                    placeholder={`Enter ${test.unit}`}
                    value={formData.testResults[test.id]}
                    onChange={(e) => setFormData({
                      ...formData,
                      testResults: { ...formData.testResults, [test.id]: e.target.value }
                    })}
                    className="input-field"
                    min="0"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="px-6 pb-8 flex gap-3">
        {step > 1 && (
          <button
            onClick={prevStep}
            className="btn-secondary flex items-center justify-center gap-2 flex-1"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </button>
        )}
        <button
          onClick={nextStep}
          disabled={!canProceed() || loading}
          className="btn-primary flex items-center justify-center gap-2 flex-1"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              {step === totalSteps ? "Complete Setup" : "Continue"}
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

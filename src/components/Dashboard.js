"use client";

import { useState, useEffect } from "react";
import { 
  Home, Dumbbell, Calendar, User, Mic, LogOut, 
  ChevronRight, Play, CheckCircle, Clock, Flame,
  TreePine, Building, Target, TrendingUp
} from "lucide-react";
import VoiceRecorder from "./VoiceRecorder";
import WorkoutPlan from "./WorkoutPlan";

const WORKOUT_TYPES = [
  { id: "home", label: "Home Workout", emoji: "🏠", icon: Home, color: "#007aff" },
  { id: "gym", label: "Gym Workout", emoji: "🏋️", icon: Building, color: "#5856d6" },
  { id: "park", label: "Park Workout", emoji: "🌳", icon: TreePine, color: "#34c759" },
];

export default function Dashboard({ user, profile, onLogout, onProfileUpdate }) {
  const [activeTab, setActiveTab] = useState("home");
  const [todayWorkout, setTodayWorkout] = useState(null);
  const [workoutLogs, setWorkoutLogs] = useState([]);
  const [selectedWorkoutType, setSelectedWorkoutType] = useState(profile?.workoutType || "home");
  const [loading, setLoading] = useState(true);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  useEffect(() => {
    fetchTodayWorkout();
    fetchWorkoutLogs();
  }, [selectedWorkoutType]);

  async function fetchTodayWorkout() {
    try {
      const response = await fetch(`/api/workout/today?userId=${user.$id}&workoutType=${selectedWorkoutType}`);
      if (response.ok) {
        const data = await response.json();
        setTodayWorkout(data.workout);
      }
    } catch (error) {
      console.error("Error fetching workout:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchWorkoutLogs() {
    try {
      const response = await fetch(`/api/workout/logs?userId=${user.$id}`);
      if (response.ok) {
        const data = await response.json();
        setWorkoutLogs(data.logs || []);
      }
    } catch (error) {
      console.error("Error fetching logs:", error);
    }
  }

  async function generateWorkoutPlan() {
    setGeneratingPlan(true);
    try {
      const response = await fetch("/api/workout/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.$id,
          profile,
          workoutType: selectedWorkoutType,
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setTodayWorkout(data.workout);
      }
    } catch (error) {
      console.error("Error generating plan:", error);
    } finally {
      setGeneratingPlan(false);
    }
  }

  function handleVoiceLog(log) {
    setWorkoutLogs(prev => [log, ...prev]);
  }

  const stats = {
    streak: workoutLogs.filter((log, i, arr) => {
      const today = new Date();
      const logDate = new Date(log.date);
      const diffDays = Math.floor((today - logDate) / (1000 * 60 * 60 * 24));
      return diffDays <= 7;
    }).length,
    totalWorkouts: workoutLogs.length,
    thisWeek: workoutLogs.filter(log => {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return new Date(log.date) >= oneWeekAgo;
    }).length,
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] safe-area-top safe-area-bottom pb-20">
      {/* Header */}
      <header className="bg-white px-6 py-4 border-b border-[#d2d2d7]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-[#86868b]">Welcome back,</p>
            <h1 className="text-xl font-bold text-[#1d1d1f]">{user.name}</h1>
          </div>
          <button 
            onClick={onLogout}
            className="w-10 h-10 rounded-full bg-[#f5f5f7] flex items-center justify-center"
          >
            <LogOut className="w-5 h-5 text-[#86868b]" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="px-6 py-6">
        {activeTab === "home" && (
          <div className="space-y-6 animate-fade-in">
            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl p-4 text-center">
                <Flame className="w-6 h-6 text-[#ff9500] mx-auto mb-2" />
                <p className="text-2xl font-bold text-[#1d1d1f]">{stats.streak}</p>
                <p className="text-xs text-[#86868b]">Day Streak</p>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center">
                <TrendingUp className="w-6 h-6 text-[#34c759] mx-auto mb-2" />
                <p className="text-2xl font-bold text-[#1d1d1f]">{stats.thisWeek}</p>
                <p className="text-xs text-[#86868b]">This Week</p>
              </div>
              <div className="bg-white rounded-2xl p-4 text-center">
                <Target className="w-6 h-6 text-[#007aff] mx-auto mb-2" />
                <p className="text-2xl font-bold text-[#1d1d1f]">{stats.totalWorkouts}</p>
                <p className="text-xs text-[#86868b]">Total</p>
              </div>
            </div>

            {/* Workout Type Selector */}
            <div>
              <h2 className="text-sm font-semibold text-[#86868b] mb-3 uppercase tracking-wide">
                Workout Location
              </h2>
              <div className="flex gap-3 overflow-x-auto pb-2">
                {WORKOUT_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedWorkoutType(type.id)}
                    className={`flex-shrink-0 flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-all ${
                      selectedWorkoutType === type.id
                        ? "border-[#007aff] bg-blue-50"
                        : "border-transparent bg-white"
                    }`}
                  >
                    <span className="text-xl">{type.emoji}</span>
                    <span className={`font-medium ${
                      selectedWorkoutType === type.id ? "text-[#007aff]" : "text-[#1d1d1f]"
                    }`}>
                      {type.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Today's Workout */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-[#86868b] uppercase tracking-wide">
                  Today&apos;s Workout
                </h2>
                <button 
                  onClick={generateWorkoutPlan}
                  disabled={generatingPlan}
                  className="text-sm text-[#007aff] font-medium"
                >
                  {generatingPlan ? "Generating..." : "Refresh Plan"}
                </button>
              </div>

              {loading ? (
                <div className="bg-white rounded-2xl p-8 text-center">
                  <div className="w-8 h-8 border-3 border-[#007aff] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-[#86868b]">Loading workout...</p>
                </div>
              ) : todayWorkout ? (
                <WorkoutPlan workout={todayWorkout} userId={user.$id} onComplete={fetchWorkoutLogs} />
              ) : (
                <div className="bg-white rounded-2xl p-8 text-center">
                  <Dumbbell className="w-12 h-12 text-[#d2d2d7] mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-[#1d1d1f] mb-2">No Workout Today</h3>
                  <p className="text-[#86868b] mb-4">Generate a personalized workout plan</p>
                  <button 
                    onClick={generateWorkoutPlan}
                    disabled={generatingPlan}
                    className="btn-primary inline-flex items-center gap-2"
                  >
                    {generatingPlan ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Play className="w-5 h-5" />
                        Generate Plan
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "record" && (
          <VoiceRecorder 
            userId={user.$id} 
            onLogSaved={handleVoiceLog}
            profile={profile}
          />
        )}

        {activeTab === "history" && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-sm font-semibold text-[#86868b] uppercase tracking-wide">
              Workout History
            </h2>
            
            {workoutLogs.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center">
                <Calendar className="w-12 h-12 text-[#d2d2d7] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-[#1d1d1f] mb-2">No Workouts Yet</h3>
                <p className="text-[#86868b]">Start recording your workouts using voice</p>
              </div>
            ) : (
              <div className="space-y-3">
                {workoutLogs.map((log, index) => (
                  <div key={log.$id || index} className="bg-white rounded-2xl p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-[#1d1d1f]">{log.title || "Workout"}</p>
                        <p className="text-sm text-[#86868b]">
                          {new Date(log.date).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </p>
                      </div>
                      <CheckCircle className="w-5 h-5 text-[#34c759]" />
                    </div>
                    {log.exercises && (
                      <div className="mt-3 pt-3 border-t border-[#f5f5f7]">
                        <p className="text-sm text-[#86868b]">
                          {log.exercises.map(e => e.name).join(", ")}
                        </p>
                      </div>
                    )}
                    {log.transcript && (
                      <div className="mt-3 pt-3 border-t border-[#f5f5f7]">
                        <p className="text-sm text-[#86868b] italic">&quot;{log.transcript}&quot;</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white rounded-2xl p-6 text-center">
              <div className="w-20 h-20 bg-gradient-to-br from-[#007aff] to-[#5856d6] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl text-white font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <h2 className="text-xl font-bold text-[#1d1d1f]">{user.name}</h2>
              <p className="text-[#86868b]">{user.email}</p>
            </div>

            <div className="bg-white rounded-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#f5f5f7]">
                <h3 className="text-sm font-semibold text-[#86868b] uppercase">Profile Info</h3>
              </div>
              <div className="divide-y divide-[#f5f5f7]">
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#86868b]">Age</span>
                  <span className="font-medium text-[#1d1d1f]">{profile?.age} years</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#86868b]">Weight</span>
                  <span className="font-medium text-[#1d1d1f]">{profile?.weight} kg</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#86868b]">Height</span>
                  <span className="font-medium text-[#1d1d1f]">{profile?.height} cm</span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#86868b]">Goal</span>
                  <span className="font-medium text-[#1d1d1f] capitalize">
                    {profile?.goal?.replace("_", " ")}
                  </span>
                </div>
                <div className="px-4 py-3 flex justify-between">
                  <span className="text-[#86868b]">Fitness Level</span>
                  <span className="font-medium text-[#1d1d1f] capitalize">{profile?.fitnessLevel}</span>
                </div>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="w-full bg-white text-[#ff3b30] py-4 rounded-2xl font-semibold"
            >
              Sign Out
            </button>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#d2d2d7] px-6 py-2 safe-area-bottom">
        <div className="flex justify-around">
          {[
            { id: "home", icon: Home, label: "Home" },
            { id: "record", icon: Mic, label: "Record" },
            { id: "history", icon: Calendar, label: "History" },
            { id: "profile", icon: User, label: "Profile" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center py-2 px-4 ${
                activeTab === tab.id ? "text-[#007aff]" : "text-[#86868b]"
              }`}
            >
              <tab.icon className="w-6 h-6 mb-1" />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

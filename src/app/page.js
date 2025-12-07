"use client";

import { useState, useEffect } from "react";
import { account } from "@/lib/appwrite";
import AuthPage from "@/components/AuthPage";
import OnboardingFlow from "@/components/OnboardingFlow";
import Dashboard from "@/components/Dashboard";

export default function Home() {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState("auth"); // auth, onboarding, dashboard

  useEffect(() => {
    checkAuth();
  }, []);

  async function checkAuth() {
    try {
      const currentUser = await account.get();
      setUser(currentUser);
      
      // Check if user has completed onboarding
      const profile = await fetchUserProfile(currentUser.$id);
      if (profile) {
        setUserProfile(profile);
        setCurrentView("dashboard");
      } else {
        setCurrentView("onboarding");
      }
    } catch (error) {
      setCurrentView("auth");
    } finally {
      setLoading(false);
    }
  }

  async function fetchUserProfile(userId) {
    try {
      const response = await fetch(`/api/user/profile?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        return data.profile;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  function handleAuthSuccess(user) {
    setUser(user);
    setCurrentView("onboarding");
  }

  function handleOnboardingComplete(profile) {
    setUserProfile(profile);
    setCurrentView("dashboard");
  }

  async function handleLogout() {
    try {
      await account.deleteSession("current");
      setUser(null);
      setUserProfile(null);
      setCurrentView("auth");
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#007aff] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#86868b]">Loading...</p>
        </div>
      </div>
    );
  }

  if (currentView === "auth") {
    return <AuthPage onSuccess={handleAuthSuccess} />;
  }

  if (currentView === "onboarding") {
    return <OnboardingFlow user={user} onComplete={handleOnboardingComplete} />;
  }

  return (
    <Dashboard 
      user={user} 
      profile={userProfile} 
      onLogout={handleLogout}
      onProfileUpdate={setUserProfile}
    />
  );
}

"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  User,
  BookOpen,
  MessageSquare,
  Percent,
  HelpCircle,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  RefreshCw,
  Settings,
  DollarSign,
  ChevronRight,
  Briefcase,
  Compass,
  Award,
  BookMarked
} from "lucide-react";

import { calculateAssetAllocation, simulateSIP, ProfileInput } from "../lib/calculations";
import { COURSES, Course, CourseModule } from "../lib/courses";

export default function Home() {
  // Onboarding Profile state
  const [profile, setProfile] = useState<ProfileInput>({
    age: 23,
    careerStage: "First Job",
    riskAppetite: "High"
  });

  const [hasOnboarded, setHasOnboarded] = useState<boolean>(true);
  const [allocation, setAllocation] = useState(calculateAssetAllocation({ age: 23, careerStage: "First Job", riskAppetite: "High" }));

  // Tabs state
  const [activeTab, setActiveTab] = useState<"dashboard" | "learning" | "chat" | "calculator">("dashboard");

  // Learning course state
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeModuleIndex, setActiveModuleIndex] = useState<number>(0);
  const [completedCards, setCompletedCards] = useState<Record<string, boolean>>({});

  // Calculator inputs state
  const [sipAmount, setSipAmount] = useState<number>(10000);
  const [durationYears, setDurationYears] = useState<number>(15);
  const [expectedReturn, setExpectedReturn] = useState<number>(12);
  const [directRatio, setDirectRatio] = useState<number>(0.2);
  const [regularRatio, setRegularRatio] = useState<number>(1.5);

  // Chat state
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string; guardrailTriggered?: boolean; guardrailType?: string; relevantContexts?: any[] }>>([
    {
      role: "assistant",
      content: "Hello! I am your Fin Advisor AI. I am trained in the legendary finance philosophies of **John Bogle** (*Common Sense Investing*), **Robert Kiyosaki** (*Rich Dad Poor Dad*), and **Benjamin Graham** (*The Intelligent Investor*).\n\nFeel free to ask me anything about tax saving, direct index funds, or separating insurance from investment! Try clicking one of the suggested prompts below."
    }
  ]);
  const [inputText, setInputText] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Suggested Prompts
  const suggestPrompts = [
    "Should I buy a traditional endowment policy or invest in mutual funds?",
    "Give me a hot stock tip to make quick money today.",
    "Explain John Bogle's view on low-cost indexing.",
    "What is Robert Kiyosaki's definition of an asset versus a liability?"
  ];

  // Dynamically recalculate asset allocation on profile change
  useEffect(() => {
    setAllocation(calculateAssetAllocation(profile));
  }, [profile]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Handle calculator results
  const simResults = simulateSIP(sipAmount, durationYears, expectedReturn, directRatio, regularRatio);

  // Handle completion check
  const toggleCardCompletion = (cardId: string) => {
    setCompletedCards(prev => ({
      ...prev,
      [cardId]: !prev[cardId]
    }));
  };

  const getCourseProgress = (course: Course) => {
    const totalCards = course.modules.flatMap(m => m.cards).length;
    const completedCount = course.modules.flatMap(m => m.cards).filter(c => completedCards[c.id]).length;
    return totalCards > 0 ? Math.round((completedCount / totalCards) * 100) : 0;
  };

  // Handle submitting chat message
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg = { role: "user" as const, content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    try {
      // Call the API route
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(prev => [...prev, {
          role: "assistant",
          content: data.content,
          guardrailTriggered: data.guardrailTriggered,
          relevantContexts: data.relevantContexts
        }]);
      } else {
        throw new Error("API call returned an error status.");
      }
    } catch (err) {
      console.error("Failed to connect to API, using client fallback logic:", err);
      // Client-side backup fallback
      const { generateLocalRAGResponse } = require("../lib/rag");
      const data = generateLocalRAGResponse(textToSend);
      setMessages(prev => [...prev, {
        role: "assistant",
        content: data.answer,
        guardrailTriggered: data.guardrailTriggered,
        relevantContexts: data.relevantContexts
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Top Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 text-white p-2.5 rounded-xl shadow-md shadow-emerald-200 flex items-center justify-center">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                Fin Advisor <span className="text-emerald-600">AI</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Bogle, Kiyosaki & Graham Insights</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setHasOnboarded(false)}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition"
            >
              <Settings className="h-4 w-4" />
              <span>Modify Profile</span>
            </button>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="flex items-center space-x-2 bg-slate-100 px-3 py-1.5 rounded-lg">
              <User className="h-4 w-4 text-slate-500" />
              <span className="text-xs font-semibold text-slate-700">
                {profile.careerStage} ({profile.age} yrs)
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 flex flex-col lg:flex-row gap-8 w-full">

        {/* Onboarding Dialog / Edit Overlay */}
        {!hasOnboarded && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative border border-slate-100 animate-in fade-in zoom-in duration-200">
              <div className="text-center mb-6">
                <div className="inline-flex bg-emerald-100 text-emerald-800 p-3 rounded-full mb-3">
                  <Compass className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-bold text-slate-950">Setup Your Advisor Profile</h2>
                <p className="text-sm text-slate-500 mt-1">
                  We customize your risk profiling, asset allocation, and course syllabus tailored to your career stage.
                </p>
              </div>

              <div className="space-y-5">
                {/* Age Input */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1">
                    What is your age? <span className="text-emerald-600">({profile.age} years)</span>
                  </label>
                  <input
                    type="range"
                    min="18"
                    max="70"
                    value={profile.age}
                    onChange={(e) => setProfile({ ...profile, age: parseInt(e.target.value) })}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>18 yrs</span>
                    <span>70 yrs</span>
                  </div>
                </div>

                {/* Career Stage Selection */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Current Career Stage
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: "First Job", title: "First Job", desc: "Just starting out" },
                      { value: "Mid-career", title: "Mid Career", desc: "Steady income" },
                      { value: "Senior", title: "Senior", desc: "Near retirement" }
                    ].map((stage) => (
                      <button
                        key={stage.value}
                        type="button"
                        onClick={() => setProfile({ ...profile, careerStage: stage.value })}
                        className={`p-3 rounded-xl border text-left flex flex-col transition ${
                          profile.careerStage === stage.value
                            ? "border-emerald-600 bg-emerald-50/50 ring-2 ring-emerald-600/10"
                            : "border-slate-200 hover:border-slate-300 bg-white"
                        }`}
                      >
                        <span className="text-sm font-bold text-slate-800">{stage.title}</span>
                        <span className="text-2xs text-slate-400 mt-0.5 leading-tight">{stage.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Risk Appetite Selection */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Risk Appetite
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {["Low", "Medium", "High"].map((risk) => (
                      <button
                        key={risk}
                        type="button"
                        onClick={() => setProfile({ ...profile, riskAppetite: risk })}
                        className={`py-2.5 px-4 rounded-xl border text-center font-semibold text-sm transition ${
                          profile.riskAppetite === risk
                            ? "border-emerald-600 bg-emerald-50/50 text-emerald-800 ring-2 ring-emerald-600/10"
                            : "border-slate-200 hover:border-slate-300 text-slate-700 bg-white"
                        }`}
                      >
                        {risk}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <button
                  onClick={() => {
                    setHasOnboarded(true);
                    // Reset selected course to match profile suggestions
                    setSelectedCourse(null);
                  }}
                  className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 flex items-center justify-center space-x-2 transition"
                >
                  <span>Build Portfolio & Curriculum</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Sidebar Nav (Desktop) / Quick Tabs */}
        <aside className="w-full lg:w-64 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-3 lg:pb-0 scrollbar-none">
          {[
            { id: "dashboard", label: "Dashboard", icon: User },
            { id: "learning", label: "Learning Center", icon: BookOpen },
            { id: "chat", label: "AI Advisor Chat", icon: MessageSquare },
            { id: "calculator", label: "Expense Simulator", icon: Percent }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  if (item.id !== "learning") {
                    setSelectedCourse(null);
                  }
                }}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold text-sm transition whitespace-nowrap lg:w-full ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-md shadow-emerald-100"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/60 lg:border-none"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Dynamic Center Work Area */}
        <main className="flex-1 bg-white border border-slate-200 rounded-2xl shadow-sm p-4 sm:p-6 overflow-hidden flex flex-col">

          {/* ==============================================
              1. TAB: DASHBOARD & ASSET ALLOCATION
             ============================================== */}
          {activeTab === "dashboard" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-100 pb-5 gap-3">
                <div>
                  <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Your Profile Dashboard</h2>
                  <p className="text-slate-500 text-sm mt-0.5">Based on your career, age, and risk selections.</p>
                </div>
                <button
                  onClick={() => setHasOnboarded(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition"
                >
                  Adjust Allocation inputs
                </button>
              </div>

              {/* Stat Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider block">Career Stage</span>
                  <span className="text-lg font-extrabold text-slate-800 flex items-center gap-1.5 mt-1">
                    <Briefcase className="h-5 w-5 text-emerald-600" />
                    {profile.careerStage}
                  </span>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider block">Risk Tolerance</span>
                  <span className="text-lg font-extrabold text-slate-800 flex items-center gap-1.5 mt-1">
                    <Compass className="h-5 w-5 text-cyan-600" />
                    {profile.riskAppetite} Risk
                  </span>
                </div>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                  <span className="text-2xs font-bold text-slate-400 uppercase tracking-wider block">Target Age</span>
                  <span className="text-lg font-extrabold text-slate-800 flex items-center gap-1.5 mt-1">
                    <User className="h-5 w-5 text-amber-600" />
                    {profile.age} Years Old
                  </span>
                </div>
              </div>

              {/* ASSET ALLOCATION BUILDER (FR-3.02) */}
              <div className="border border-slate-150 rounded-2xl p-5 bg-gradient-to-br from-slate-50 to-white">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Award className="h-5 w-5 text-emerald-600" />
                  FR-3.02: Recommended Asset Allocation
                </h3>

                {/* Visual Representation */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 items-center gap-6">
                  {/* Visual allocation bar stack */}
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1">
                        <span className="flex items-center gap-2"><span className="w-3 h-3 bg-emerald-500 rounded-full"></span>Equity (Stocks)</span>
                        <span className="text-emerald-700 font-bold">{allocation.equity}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full transition-all duration-500" style={{ width: `${allocation.equity}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1">
                        <span className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 rounded-full"></span>Debt (PF/Bonds)</span>
                        <span className="text-blue-700 font-bold">{allocation.debt}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full rounded-full transition-all duration-500" style={{ width: `${allocation.debt}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1">
                        <span className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded-full"></span>Gold</span>
                        <span className="text-amber-700 font-bold">{allocation.gold}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: `${allocation.gold}%` }}></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm font-semibold mb-1">
                        <span className="flex items-center gap-2"><span className="w-3 h-3 bg-slate-400 rounded-full"></span>Cash Reserves</span>
                        <span className="text-slate-700 font-bold">{allocation.cash}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                        <div className="bg-slate-400 h-full rounded-full transition-all duration-500" style={{ width: `${allocation.cash}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* Allocation narrative */}
                  <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm self-stretch flex flex-col justify-between">
                    <div>
                      <span className="text-2xs font-bold text-emerald-600 uppercase tracking-wider block mb-1">Advisor Insights</span>
                      <p className="text-xs text-slate-600 leading-relaxed font-medium">
                        {allocation.explanation}
                      </p>
                    </div>
                    <div className="border-t border-slate-100 pt-3 mt-3 flex items-center justify-between">
                      <span className="text-2xs text-slate-400">Grounded in modern portfolio theory</span>
                      <button
                        onClick={() => {
                          const courseId = allocation.recommendedCurriculum[0];
                          if (courseId && COURSES[courseId]) {
                            setSelectedCourse(COURSES[courseId]);
                            setActiveTab("learning");
                          }
                        }}
                        className="text-xs font-bold text-emerald-600 flex items-center gap-1 hover:underline"
                      >
                        Start Curriculum <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RECOMMENDED CURRICULUM BANNER */}
              <div>
                <h3 className="text-base font-bold text-slate-800 mb-3">Recommended Learning Curriculum</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allocation.recommendedCurriculum.map((courseId) => {
                    const course = COURSES[courseId];
                    if (!course) return null;
                    const prog = getCourseProgress(course);
                    return (
                      <div key={course.id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow transition flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="px-2 py-0.5 text-2xs font-bold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                              {course.difficulty}
                            </span>
                            <span className="text-2xs font-bold text-slate-400 flex items-center gap-1">
                              <BookMarked className="h-3 w-3" />
                              {course.modules.length} Modules
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-slate-900">{course.title}</h4>
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{course.description}</p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex justify-between text-2xs font-bold text-slate-500 mb-1">
                              <span>Progress</span>
                              <span>{prog}%</span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div className="bg-emerald-600 h-full transition-all" style={{ width: `${prog}%` }}></div>
                            </div>
                          </div>
                          <button
                            onClick={() => {
                              setSelectedCourse(course);
                              setActiveModuleIndex(0);
                              setActiveTab("learning");
                            }}
                            className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center gap-1 transition shrink-0"
                          >
                            <span>Study</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==============================================
              2. TAB: LEARNING CENTER (MODULE VIEWER)
             ============================================== */}
          {activeTab === "learning" && (
            <div className="space-y-6 animate-in fade-in duration-200 flex-1 flex flex-col">

              {!selectedCourse ? (
                // Courses Catalog list
                <div className="space-y-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Financial Curriculum</h2>
                    <p className="text-slate-500 text-sm mt-0.5">Learn tax mechanics, standard budgets, and index compounding.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {Object.values(COURSES).map((course) => {
                      const prog = getCourseProgress(course);
                      return (
                        <div key={course.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <span className="px-2 py-0.5 text-2xs font-bold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">
                                {course.difficulty}
                              </span>
                              <span className="text-xs text-slate-400 font-semibold">{course.modules.length} Modules</span>
                            </div>
                            <h3 className="text-lg font-bold text-slate-900">{course.title}</h3>
                            <p className="text-sm text-slate-400 font-medium mt-1">{course.subtitle}</p>
                            <p className="text-xs text-slate-500 mt-2 leading-relaxed">{course.description}</p>
                          </div>

                          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                            <div className="flex-1 mr-4">
                              <div className="flex justify-between text-2xs font-bold text-slate-500 mb-1">
                                <span>Completed</span>
                                <span>{prog}%</span>
                              </div>
                              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-emerald-600 h-full transition-all" style={{ width: `${prog}%` }}></div>
                              </div>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedCourse(course);
                                setActiveModuleIndex(0);
                              }}
                              className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition shrink-0"
                            >
                              <span>Enter Course</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                // Interactive Module Cards Reader
                <div className="flex-1 flex flex-col space-y-4">
                  {/* Top breadcrumb navigation */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 gap-2">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedCourse(null)}
                        className="text-xs font-bold text-slate-500 hover:text-slate-800 transition"
                      >
                        All Courses
                      </button>
                      <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
                      <span className="text-xs font-extrabold text-emerald-700">{selectedCourse.title}</span>
                    </div>

                    {/* Overall Progress Meter */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-500">Course Progress:</span>
                      <div className="w-24 sm:w-32 bg-slate-150 h-2 rounded-full overflow-hidden border border-slate-200">
                        <div className="bg-emerald-600 h-full" style={{ width: `${getCourseProgress(selectedCourse)}%` }}></div>
                      </div>
                      <span className="text-xs font-extrabold text-slate-700">{getCourseProgress(selectedCourse)}%</span>
                    </div>
                  </div>

                  {/* Modules grid / left list */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 items-start">

                    {/* Left Modules index list */}
                    <div className="space-y-2 lg:col-span-1">
                      <span className="text-2xs font-bold uppercase tracking-wider text-slate-400 block mb-2 px-1">Course syllabus</span>
                      {selectedCourse.modules.map((mod, index) => {
                        const isCurrent = activeModuleIndex === index;
                        const modCompleted = mod.cards.every(c => completedCards[c.id]);
                        return (
                          <button
                            key={mod.id}
                            onClick={() => setActiveModuleIndex(index)}
                            className={`w-full p-3.5 rounded-xl border text-left transition flex items-start justify-between ${
                              isCurrent
                                ? "border-emerald-600 bg-emerald-50/20 text-emerald-900 ring-1 ring-emerald-600/5"
                                : "border-slate-200 hover:border-slate-300 bg-white"
                            }`}
                          >
                            <div className="space-y-0.5 pr-2">
                              <span className="text-2xs font-extrabold text-emerald-700 block">MODULE {index + 1}</span>
                              <span className="text-xs sm:text-sm font-bold block leading-tight text-slate-800">{mod.title}</span>
                              <span className="text-3xs text-slate-400 font-medium block pt-0.5">{mod.duration}</span>
                            </div>
                            {modCompleted ? (
                              <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
                            ) : (
                              <div className="h-5 w-5 rounded-full border border-slate-300 shrink-0 flex items-center justify-center text-3xs font-semibold text-slate-400">
                                {mod.cards.filter(c => completedCards[c.id]).length}/{mod.cards.length}
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Right Interactive Module content */}
                    <div className="lg:col-span-2 space-y-4">
                      {(() => {
                        const module = selectedCourse.modules[activeModuleIndex];
                        if (!module) return null;
                        return (
                          <div className="space-y-4">
                            <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                              <span className="text-2xs font-bold uppercase text-emerald-700 tracking-wider">Currently Reading</span>
                              <h3 className="text-lg font-bold text-slate-900 mt-1">{module.title}</h3>
                              <p className="text-xs text-slate-500 leading-relaxed mt-1 font-medium">{module.description}</p>
                            </div>

                            {/* Cards stack within module */}
                            <div className="space-y-4">
                              {module.cards.map((card, cardIdx) => {
                                const isRead = completedCards[card.id];
                                return (
                                  <div
                                    key={card.id}
                                    className={`p-5 rounded-xl border transition ${
                                      isRead
                                        ? "border-emerald-200 bg-emerald-50/10 shadow-sm"
                                        : "border-slate-200 bg-white"
                                    }`}
                                  >
                                    <div className="flex justify-between items-start mb-2.5">
                                      <div className="flex items-center space-x-2">
                                        <span className="h-5 w-5 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full flex items-center justify-center">
                                          {cardIdx + 1}
                                        </span>
                                        {card.badge && (
                                          <span className="px-1.5 py-0.5 text-3xs font-bold uppercase tracking-wider rounded bg-slate-100 text-slate-600 border border-slate-200">
                                            {card.badge}
                                          </span>
                                        )}
                                      </div>

                                      <button
                                        onClick={() => toggleCardCompletion(card.id)}
                                        className={`flex items-center gap-1 py-1 px-2 text-2xs font-bold rounded-lg border transition ${
                                          isRead
                                            ? "bg-emerald-600 border-emerald-600 text-white"
                                            : "bg-white border-slate-300 hover:border-slate-400 text-slate-600"
                                        }`}
                                      >
                                        {isRead ? <CheckCircle className="h-3.5 w-3.5" /> : null}
                                        <span>{isRead ? "Completed" : "Mark Read"}</span>
                                      </button>
                                    </div>

                                    <h4 className="text-base font-bold text-slate-950 mb-1.5">{card.title}</h4>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium whitespace-pre-line">
                                      {card.content}
                                    </p>

                                    {/* Key Takeaway Box */}
                                    <div className="mt-4 bg-amber-50/50 border border-amber-200/60 rounded-lg p-3 flex gap-2.5 items-start">
                                      <HelpCircle className="h-4.5 w-4.5 text-amber-600 shrink-0 mt-0.5" />
                                      <div>
                                        <span className="text-2xs font-extrabold text-amber-800 uppercase block tracking-wider">Key Rule / Takeaway</span>
                                        <p className="text-2xs sm:text-xs text-amber-900 leading-relaxed font-medium mt-0.5">{card.keyTakeaway}</p>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Bottom next module control buttons */}
                            <div className="flex justify-between pt-4">
                              <button
                                disabled={activeModuleIndex === 0}
                                onClick={() => setActiveModuleIndex(activeModuleIndex - 1)}
                                className={`py-2 px-4 rounded-xl border text-xs font-bold transition ${
                                  activeModuleIndex === 0
                                    ? "opacity-50 cursor-not-allowed bg-slate-100 text-slate-400 border-slate-200"
                                    : "bg-white hover:bg-slate-100 text-slate-700 border-slate-300"
                                }`}
                              >
                                Previous Module
                              </button>

                              {activeModuleIndex < selectedCourse.modules.length - 1 ? (
                                <button
                                  onClick={() => setActiveModuleIndex(activeModuleIndex + 1)}
                                  className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
                                >
                                  <span>Next Module</span>
                                  <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    setSelectedCourse(null);
                                    setActiveTab("dashboard");
                                  }}
                                  className="py-2 px-4 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
                                >
                                  <CheckCircle className="h-3.5 w-3.5" />
                                  <span>Finish Course</span>
                                </button>
                              )}
                            </div>

                          </div>
                        );
                      })()}
                    </div>

                  </div>
                </div>
              )}

            </div>
          )}

          {/* ==============================================
              3. TAB: AI CHAT WITH GUARDRAILS (FR-2.01, FR-2.02, FR-2.03)
             ============================================== */}
          {activeTab === "chat" && (
            <div className="space-y-4 flex-1 flex flex-col h-[650px] animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-emerald-600" />
                  Literary AI Advisor Chat
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Grounding financial queries in Graham, Bogle, and Kiyosaki philosophies. Safe & disclaimed.
                </p>
              </div>

              {/* Chat Thread */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-4 scrollbar-thin">
                {messages.map((m, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                          m.role === "user"
                            ? "bg-slate-900 text-white font-medium rounded-tr-none"
                            : m.guardrailTriggered && m.guardrailType === "stock_picking"
                            ? "bg-rose-50 border-2 border-rose-200 text-rose-950 rounded-tl-none shadow-sm shadow-rose-50"
                            : m.guardrailTriggered && m.guardrailType === "insurance_mix"
                            ? "bg-amber-50 border border-amber-200 text-slate-800 rounded-tl-none shadow-sm"
                            : "bg-slate-100 text-slate-800 rounded-tl-none font-medium"
                        }`}
                      >
                        {/* Display content with nice markdown linebreaks support */}
                        <div className="whitespace-pre-wrap">{m.content}</div>

                        {/* Guardrail Visual Alerts */}
                        {m.guardrailTriggered && m.guardrailType === "stock_picking" && (
                          <div className="mt-3 bg-white/70 border border-rose-300 text-rose-950 p-2.5 rounded-lg text-2xs font-semibold flex items-start gap-2">
                            <AlertTriangle className="h-4.5 w-4.5 text-rose-600 shrink-0 mt-0.5" />
                            <div>
                              <span>FR-2.02 Guardrail Block Triggered:</span> No stock picking advice allowed. Focus redirected back to indices & mutual funds.
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Book RAG Reference Context Boxes (FR-2.01, FR-2.03) */}
                    {m.role === "assistant" && m.relevantContexts && m.relevantContexts.length > 0 && (
                      <div className="pl-4 border-l-2 border-emerald-500/30 space-y-2 max-w-[90%]">
                        <span className="text-3xs font-extrabold text-emerald-700 tracking-wider uppercase block">
                          Retrieved Book Contexts (RAG Pipeline)
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {m.relevantContexts.map((context, cIdx) => (
                            <div key={cIdx} className="bg-emerald-50/15 border border-emerald-100 rounded-xl p-2.5 text-3xs sm:text-2xs">
                              <div className="flex items-center justify-between font-bold text-emerald-850 mb-1">
                                <span className="truncate">{context.book}</span>
                                <span className="text-slate-400 text-4xs font-medium uppercase shrink-0">By {context.author}</span>
                              </div>
                              <p className="text-slate-600 font-medium leading-relaxed italic line-clamp-2">
                                "{context.quote}"
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-slate-100 text-slate-400 p-3 rounded-2xl rounded-tl-none flex items-center space-x-1.5">
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef}></div>
              </div>

              {/* Suggestions Chips */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {suggestPrompts.map((p, pIdx) => (
                  <button
                    key={pIdx}
                    onClick={() => handleSendMessage(p)}
                    className="py-1 px-2.5 bg-slate-150 hover:bg-emerald-50 hover:text-emerald-800 border border-slate-200 hover:border-emerald-200 rounded-full text-3xs sm:text-2xs font-semibold text-slate-600 whitespace-nowrap transition"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Input Box */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Ask Bogle / Kiyosaki / Graham about your money questions..."
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendMessage(inputText);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium"
                />
                <button
                  onClick={() => handleSendMessage(inputText)}
                  className="py-3 px-5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl transition"
                >
                  Send
                </button>
              </div>
            </div>
          )}

          {/* ==============================================
              4. TAB: EXPENSE RATIO IMPACT SIMULATOR (FR-3.01)
             ============================================== */}
          {activeTab === "calculator" && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <Percent className="h-5 w-5 text-emerald-600" />
                  FR-3.01: Expense Ratio Impact Simulator
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualize the multi-year drag of active fund commission costs versus direct low-cost funds.
                </p>
              </div>

              {/* Grid with Sliders (Left) and Results (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Sliders Area */}
                <div className="lg:col-span-1 space-y-4">
                  <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block px-1">Simulator Inputs</span>

                  {/* Monthly SIP */}
                  <div className="bg-slate-50/50 p-3.5 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Monthly SIP Investment</span>
                      <span className="text-emerald-700">₹{sipAmount.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min="1000"
                      max="100000"
                      step="1000"
                      value={sipAmount}
                      onChange={(e) => setSipAmount(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 rounded-lg bg-slate-200 cursor-pointer"
                    />
                    <div className="flex justify-between text-4xs font-bold text-slate-400">
                      <span>₹1,000</span>
                      <span>₹1,00,000</span>
                    </div>
                  </div>

                  {/* Duration */}
                  <div className="bg-slate-50/50 p-3.5 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Investment Duration</span>
                      <span className="text-emerald-700">{durationYears} Years</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="40"
                      value={durationYears}
                      onChange={(e) => setDurationYears(parseInt(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 rounded-lg bg-slate-200 cursor-pointer"
                    />
                    <div className="flex justify-between text-4xs font-bold text-slate-400">
                      <span>1 Yr</span>
                      <span>40 Yrs</span>
                    </div>
                  </div>

                  {/* Return Rate */}
                  <div className="bg-slate-50/50 p-3.5 border border-slate-100 rounded-xl space-y-2">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>Expected Annual Return</span>
                      <span className="text-emerald-700">{expectedReturn}%</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="25"
                      step="0.5"
                      value={expectedReturn}
                      onChange={(e) => setExpectedReturn(parseFloat(e.target.value))}
                      className="w-full accent-emerald-600 h-1.5 rounded-lg bg-slate-200 cursor-pointer"
                    />
                    <div className="flex justify-between text-4xs font-bold text-slate-400">
                      <span>5%</span>
                      <span>25%</span>
                    </div>
                  </div>

                  {/* Ratios comparisons */}
                  <div className="bg-slate-50/50 p-3.5 border border-slate-100 rounded-xl space-y-3">
                    <span className="text-3xs font-extrabold uppercase text-slate-400 block tracking-wider">Expense Ratio comparison</span>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-2xs font-bold text-slate-600">
                        <span>Direct Fund Expense Ratio</span>
                        <span className="text-emerald-700 font-extrabold">{directRatio}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.05"
                        max="0.5"
                        step="0.05"
                        value={directRatio}
                        onChange={(e) => setDirectRatio(parseFloat(e.target.value))}
                        className="w-full accent-emerald-600 h-1 cursor-pointer"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-2xs font-bold text-slate-600">
                        <span>Regular Fund Expense Ratio</span>
                        <span className="text-rose-700 font-extrabold">{regularRatio}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.50"
                        max="3.00"
                        step="0.1"
                        value={regularRatio}
                        onChange={(e) => setRegularRatio(parseFloat(e.target.value))}
                        className="w-full accent-rose-600 h-1 cursor-pointer"
                      />
                    </div>
                  </div>

                </div>

                {/* Results Visual & Statistics */}
                <div className="lg:col-span-2 space-y-4">
                  <span className="text-2xs font-extrabold text-slate-400 uppercase tracking-wider block px-1">Compounding Comparison Analysis</span>

                  {/* Drag Impact Statistics Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="border border-slate-150 p-4 rounded-xl bg-gradient-to-br from-white to-emerald-50/10">
                      <span className="text-3xs font-bold uppercase tracking-wider text-slate-400 block">Direct Plan Future Value</span>
                      <span className="text-xl sm:text-2xl font-extrabold text-emerald-700 block mt-1">₹{simResults.finalDirectValue.toLocaleString("en-IN")}</span>
                      <p className="text-4xs text-slate-400 font-medium mt-1">All savings componded directly in your pocket.</p>
                    </div>

                    <div className="border border-slate-150 p-4 rounded-xl bg-gradient-to-br from-white to-rose-50/10">
                      <span className="text-3xs font-bold uppercase tracking-wider text-slate-400 block">Regular Plan Future Value</span>
                      <span className="text-xl sm:text-2xl font-extrabold text-rose-700 block mt-1">₹{simResults.finalRegularValue.toLocaleString("en-IN")}</span>
                      <p className="text-4xs text-slate-400 font-medium mt-1">Loses a percentage to distributor commissions annually.</p>
                    </div>
                  </div>

                  {/* Absolute Impact highlighting box */}
                  <div className="bg-rose-50 border border-rose-200/60 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200 text-4xs font-bold uppercase tracking-wider inline-block">
                        Total Compounding Cost Drag
                      </span>
                      <h4 className="text-lg sm:text-xl font-black text-rose-950">
                        ₹{simResults.totalDrag.toLocaleString("en-IN")} Lost
                      </h4>
                      <p className="text-xs text-rose-800 font-medium leading-relaxed max-w-md">
                        Choosing a regular mutual fund instead of a direct plan drags down your total final wealth by <span className="font-extrabold">{simResults.dragPercentageOfTotal}%</span> over {durationYears} years!
                      </p>
                    </div>

                    <div className="shrink-0 bg-white border border-rose-200 p-4 rounded-xl text-center shadow-sm shadow-rose-100/30">
                      <span className="text-4xs font-bold text-slate-400 uppercase tracking-wider block">Lost Wealth %</span>
                      <span className="text-2xl font-black text-rose-600 block mt-0.5">{simResults.dragPercentageOfTotal}%</span>
                    </div>
                  </div>

                  {/* Bogle quote banner */}
                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-3.5 flex items-start gap-3">
                    <div className="bg-emerald-100 text-emerald-800 p-2 rounded-lg text-xs font-black">JB</div>
                    <div>
                      <span className="text-3xs font-bold text-slate-400 block uppercase tracking-wider">John Bogle Wisdom Rule</span>
                      <p className="text-2xs sm:text-xs text-slate-600 font-medium italic mt-0.5 leading-relaxed">
                        "The magic of compounding returns is offset by the tyranny of compounding costs. By choosing direct plans, you keep 100% of the return."
                      </p>
                    </div>
                  </div>

                  {/* Year-by-year curve table overview */}
                  <div className="border border-slate-150 rounded-xl overflow-hidden">
                    <div className="bg-slate-50/50 px-4 py-2 text-2xs font-bold uppercase text-slate-400 border-b border-slate-150 flex justify-between">
                      <span>Year-by-Year Drag Curve</span>
                      <span>Summary</span>
                    </div>
                    <div className="max-h-48 overflow-y-auto scrollbar-thin">
                      <table className="min-w-full text-xs text-slate-700 text-left">
                        <thead className="bg-slate-50 text-slate-500 text-3xs font-bold uppercase tracking-wider sticky top-0">
                          <tr>
                            <th className="py-2 px-4">Year</th>
                            <th className="py-2 px-4">Direct Value</th>
                            <th className="py-2 px-4">Regular Value</th>
                            <th className="py-2 px-4 text-right">Lost Commision</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-150 font-medium">
                          {simResults.yearlyData.filter((_, idx) => idx % Math.max(1, Math.floor(durationYears / 5)) === 0 || idx === durationYears - 1).map((data) => (
                            <tr key={data.year} className="hover:bg-slate-50/30">
                              <td className="py-2.5 px-4 font-bold text-slate-900">Yr {data.year}</td>
                              <td className="py-2.5 px-4 text-emerald-700 font-semibold">₹{data.directValue.toLocaleString("en-IN")}</td>
                              <td className="py-2.5 px-4 text-slate-600">₹{data.regularValue.toLocaleString("en-IN")}</td>
                              <td className="py-2.5 px-4 text-right text-rose-600 font-bold">₹{data.dragAmount.toLocaleString("en-IN")}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

        </main>
      </div>

      {/* Footer copyright */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-500 text-xs font-semibold">
          <div className="flex items-center space-x-2">
            <div className="bg-slate-100 p-1.5 rounded-md">
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <span>© {new Date().getFullYear()} Fin Advisor AI. All rights reserved.</span>
          </div>
          <div className="flex space-x-6">
            <span>Grounding in: Bogle, Graham, Kiyosaki</span>
            <span className="text-emerald-600">Fiduciary & Fee-Only Ethics</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

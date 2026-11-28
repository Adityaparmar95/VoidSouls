"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@mindspace/ui";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@mindspace/ui";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@mindspace/ui";
import {
  MoodCheckIn,
  CircleCard,
  GrowthTimeline,
  GentleDigest,
  CrisisBanner,
  moodDescriptors,
  contextTags,
  type MoodDescriptor,
} from "@mindspace/ui";
import { api } from "../lib/api";
import { formatDate } from "@mindspace/utils";

const DEMO_USER_ID = "demo-user-001";

const CIRCLES: any[] = [
  {
    id: "first-year",
    name: "First-Year Adjustment",
    description: "Navigating the transition to college life together.",
    memberCount: 342,
    isJoined: false,
  },
  {
    id: "imposter-stem",
    name: "Imposter Syndrome in STEM",
    description: "You belong here. Share and support in confidence.",
    memberCount: 218,
    isJoined: true,
  },
  {
    id: "creative-outlets",
    name: "Creative Outlets",
    description: "Art, music, writing, and making — no skill required.",
    memberCount: 156,
    isJoined: false,
  },
  {
    id: "homesickness",
    name: "Homesickness",
    description: "Missing home? You're not alone.",
    memberCount: 89,
    isJoined: false,
  },
];

export default function Dashboard() {
  const [activeTab, setActiveTab] = React.useState("checkin");
  const [isLoading, setIsLoading] = React.useState(false);
  const [latestCheckIn, setLatestCheckIn] = React.useState<any>(null);
  const [moodStats, setMoodStats] = React.useState<any>(null);

  const handleCheckInSubmit = async (data: {
    mood: string;
    energy: number;
    context: string[];
    note?: string;
  }) => {
    setIsLoading(true);
    try {
      await api.createCheckIn({
        userId: DEMO_USER_ID,
        mood: data.mood,
        energy: data.energy,
        context: data.context,
        note: data.note,
      });
      const [latest, stats] = await Promise.all([
        api.getLatestCheckIn(DEMO_USER_ID),
        api.getMoodStats(DEMO_USER_ID, 7),
      ]);
      setLatestCheckIn(latest);
      setMoodStats(stats);
    } catch (err: any) {
      console.error("Check-in failed:", err);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    const loadUserData = async () => {
      try {
        const [latest, stats] = await Promise.all([
          api.getLatestCheckIn(DEMO_USER_ID),
          api.getMoodStats(DEMO_USER_ID, 7),
        ]);
        setLatestCheckIn(latest);
        setMoodStats(stats);
      } catch (err: any) {
        console.error("Failed to load user data:", err);
      }
    };
    loadUserData();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur">
        <div className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
              M
            </div>
            <span className="font-display font-bold text-xl text-foreground tracking-tight">
              MindSpace
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Home
            </Link>
            <div className="flex items-center gap-3 px-4 py-2 rounded-full border border-border bg-secondary text-sm font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-foreground">Alex, 2nd year</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">
              Good to see you, Alex.
            </h1>
            <p className="text-muted-foreground mt-1">
              Your private space for well-being.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm">
              Profile
            </Button>
            <Button variant="calm" size="sm">
              Check In
            </Button>
          </div>
        </div>

        {/* Crisis Banner */}
        <CrisisBanner region="in" />

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="w-full grid w-full grid-cols-1 md:grid-cols-4 gap-2 p-1 rounded-xl border border-border bg-secondary p-1">
            <TabsTrigger
              value="checkin"
              className={activeTab === "checkin" ? "bg-card shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}
            >
              Check-in
            </TabsTrigger>
            <TabsTrigger
              value="circles"
              className={activeTab === "circles" ? "bg-card shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}
            >
              Circles
            </TabsTrigger>
            <TabsTrigger
              value="timeline"
              className={activeTab === "timeline" ? "bg-card shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}
            >
              Timeline
            </TabsTrigger>
            <TabsTrigger
              value="digest"
              className={activeTab === "digest" ? "bg-card shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}
            >
              Weekly Digest
            </TabsTrigger>
          </TabsList>

          {/* Check-in Tab */}
          <TabsContent value="checkin" className="mt-6 space-y-6">
            <MoodCheckIn
              onSubmit={handleCheckInSubmit}
              isLoading={isLoading}
            />
            {moodStats && (
              <Card>
                <CardHeader>
                  <CardTitle>Your mood this week</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-secondary">
                      <span className="text-2xl font-bold text-foreground">
                        {moodStats.totalCheckIns}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Check-ins
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-2 p-4 rounded-xl bg-secondary">
                      <span className="text-2xl font-bold text-foreground">
                        {moodStats.averageEnergy}/5
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Avg energy
                      </span>
                    </div>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-2">
                    {moodDescriptors.map((d) => {
                      const count =
                        moodStats.moodDistribution?.[d.id] || 0;
                      const percentage =
                        moodStats.totalCheckIns > 0
                          ? (count / moodStats.totalCheckIns) * 100
                          : 0;
                      return (
                        <div
                          key={d.id}
                          className="flex flex-col items-center gap-2"
                        >
                          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
                            <span className="text-xs font-medium">
                              {d.label.charAt(0)}
                            </span>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {d.label}
                          </span>
                          <div className="w-full h-2 rounded-full bg-border">
                            <div
                              className="h-full rounded-full bg-primary"
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Circles Tab */}
          <TabsContent value="circles" className="mt-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">
                Interest circles
              </h2>
              <Button variant="outline" size="sm">
                Create circle
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CIRCLES.map((circle) => (
                <CircleCard key={circle.id} {...circle} />
              ))}
            </div>
          </TabsContent>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="mt-6">
            <GrowthTimeline
              entries={latestCheckIn
                ? [
                    {
                      id: latestCheckIn.id,
                      date: latestCheckIn.createdAt,
                      mood: latestCheckIn.mood,
                      note: latestCheckIn.note || "",
                      type: "checkin",
                    },
                  ]
                : []}
            />
          </TabsContent>

          {/* Digest Tab */}
          <TabsContent value="digest" className="mt-6">
            {moodStats ? (
              <GentleDigest
                weekStart={formatDate(
                  new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
                )}
                moodPattern={
                  Object.entries(moodStats.moodDistribution || {}).length >
                  0
                    ? `Mostly ${
                        Object.entries(
                          moodStats.moodDistribution,
                        ).sort((a: any, b: any) => b[1] - a[1])[0]?.[0] ||
                        "calm"
                      } this week`
                    : "No data yet"
                }
                topTrigger={
                  moodStats.totalCheckIns > 0
                    ? "Academics (tagged most frequently)"
                    : "No data yet"
                }
                suggestion={
                  moodStats.totalCheckIns > 0
                    ? "Consider joining a study group circle this week."
                    : "Complete your first check-in to get personalized suggestions."
                }
              />
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-muted-foreground">
                    Complete your first check-in to see your weekly digest.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

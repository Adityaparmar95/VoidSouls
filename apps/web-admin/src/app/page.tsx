"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface StatCard {
  title: string;
  value: string | number;
  subtitle: string;
  trend?: string;
  trendDirection?: "up" | "down" | "neutral";
}

const STATS: StatCard[] = [
  {
    title: "Total students",
    value: "12,840",
    subtitle: "Across 3 campuses",
    trend: "+5.2%",
    trendDirection: "up",
  },
  {
    title: "Active check-ins (7d)",
    value: "8,912",
    subtitle: "69% of student body",
    trend: "+12%",
    trendDirection: "up",
  },
  {
    title: "Crisis alerts (30d)",
    value: "23",
    subtitle: "All triaged < 5 min",
    trend: "-8%",
    trendDirection: "down",
  },
  {
    title: "Bookings this week",
    value: "147",
    subtitle: "Counsellor appointments",
    trend: "+22%",
    trendDirection: "up",
  },
];

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Campus Admin Portal</h1>
            <p className="text-muted-foreground mt-1">
              Anonymized institutional well-being analytics. All data is k-anonymity protected (n ≥ 25).
            </p>
          </div>
          <Button variant="calm">Export report</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {STATS.map((stat, i) => (
            <Card key={i}>
              <CardHeader className="p-0 pb-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground">{stat.title}</p>
                  <CardTitle className="text-2xl font-bold">{stat.value}</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>
                </div>
                <span className={stat.trendDirection === "up"
                  ? "text-xs font-medium text-green-600"
                  : stat.trendDirection === "down"
                    ? "text-xs font-medium text-red-600"
                    : "text-xs font-medium text-muted-foreground"}>
                  {stat.trend}
                </span>
              </CardHeader>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Stress trends by department</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
              <div className="flex h-full items-center justify-center text-muted-foreground">
                Anonymized departmental stress trends would render here (ClickHouse + PostHog).
                Minimum cohort size n ≥ 25 enforced for privacy.
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Recent crisis alerts</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-3 p-4">
                <div className="flex items-center gap-3 py-2 border-b border-border-background">
                  <span className="w-2 h-2 rounded-full bg-red-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Engineering sophomore stress spike</p>
                    <p className="text-xs text-muted-foreground">18% increase during midterms • 2h ago</p>
                  </div>
                  <span className="text-xs font-medium text-green-600">Triaged</span>
                </div>
                <div className="flex items-center gap-3 py-2 border-b border-border-background">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">First-year adjustment concerns</p>
                    <p className="text-xs text-muted-foreground">Residence life • 5h ago</p>
                  </span>
                  <span className="text-xs font-medium text-green-600">Triaged</span>
                </div>
                <div className="flex items-center gap-3 py-2">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Financial stress queries</p>
                    <p className="text-xs text-muted-foreground">Tuition deadline approaching • 1d ago</p>
                  </div>
                  <span className="text-xs font-medium text-green-600">Triaged</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

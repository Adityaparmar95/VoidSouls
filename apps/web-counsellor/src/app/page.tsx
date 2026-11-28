"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConsentToggle } from "@/components/mindspace/ConsentToggle";

interface Booking {
  id: string;
  studentName: string;
  studentAlias: string;
  time: string;
  status: "pending" | "confirmed" | "completed" | "no-show";
  consentShared: boolean;
  specialty: string;
}

const BOOKINGS: Booking[] = [
  {
    id: "b-001",
    studentName: "Alex R.",
    studentAlias: "study_buddy_88",
    time: "Today, 10:00 AM",
    status: "confirmed",
    consentShared: true,
    specialty: "Anxiety & stress",
  },
  {
    id: "b-002",
    studentName: "Sam T.",
    studentAlias: "quiet_reader",
    time: "Today, 2:30 PM",
    status: "pending",
    consentShared: false,
    specialty: "Academic pressure",
  },
  {
    id: "b-003",
    studentName: "Jordan K.",
    studentAlias: "campus_artist",
    time: "Tomorrow, 11:00 AM",
    status: "pending",
    consentShared: false,
    specialty: "Adjustment & transitions",
  },
];

export default function CounsellorDashboard() {
  return (
    <div className="min-h-screen bg-background text-foreground p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Counsellor Portal</h1>
            <p className="text-muted-foreground mt-1">
              Manage bookings, review consented context, and prepare for sessions.
            </p>
          </div>
          <Button variant="calm">Mark all reviewed</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="p-0 pb-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Today's appointments</p>
                <CardTitle className="text-2xl font-bold">{BOOKINGS.length}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 pt-0">
              <p className="text-sm text-muted-foreground">
                {BOOKINGS.filter((b) => b.status === "confirmed").length} confirmed
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="p-0 pb-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending requests</p>
                <CardTitle className="text-2xl font-bold">
                  {BOOKINGS.filter((b) => b.status === "pending").length}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 pt-0">
              <p className="text-sm text-muted-foreground">
                Awaiting your confirmation
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="p-0 pb-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Consent shared</p>
                <CardTitle className="text-2xl font-bold">
                  {BOOKINGS.filter((b) => b.consentShared).length}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 pt-0">
              <p className="text-sm text-muted-foreground">
                Students sharing context
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="p-0 pb-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">No-show rate</p>
                <CardTitle className="text-2xl font-bold">8%</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 pt-0">
              <p className="text-sm text-muted-foreground">
                                Below 12% target
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Upcoming sessions</h2>
            <Button variant="outline" size="sm">Export schedule</Button>
          </div>
          <div className="rounded-xl border border-border-background bg-background shadow-sm overflow-hidden">
            {BOOKINGS.map((booking) => (
              <Card key={booking.id} className="border-none shadow-none">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full border border-border-background bg-muted flex items-center justify-center text-sm font-medium">
                      {booking.studentAlias.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {booking.studentName}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        @{booking.studentAlias} • {booking.specialty}
                      </p>
                    </div>
                  </div>
                  <div className="text-right hidden md:block">
                    <p className="text-sm font-medium text-foreground">
                      {booking.time}
                    </p>
                    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                      booking.status === "confirmed"
                        ? "bg-green-100 text-green-800"
                        : booking.status === "pending"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-gray-100 text-gray-800"
                    }`}>
                      {booking.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ConsentToggle
                      enabled={booking.consentShared}
                      onChange={() => {}}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {}}
                    >
                      View prep notes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

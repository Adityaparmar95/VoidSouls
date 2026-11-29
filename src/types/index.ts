/**
 * MindSpace — Shared TypeScript Types
 * Single source of truth for all frontend/backend data shapes.
 */

export type MoodId =
  | "overwhelmed"
  | "restless"
  | "grounded"
  | "hopeful"
  | "drained"
  | "anxious";

export interface MoodDescriptor {
  id: MoodId;
  label: string;
  color: string;
  bg: string;
  dot: string;
  emoji: string;
}

export interface ContextTag {
  id: string;
  label: string;
  icon: string;
}

export interface CheckIn {
  id: string;
  userId: string;
  mood: MoodId;
  tags: string[];
  note?: string;
  createdAt: string;
}

export interface CreateCheckInInput {
  userId: string;
  mood: MoodId;
  tags?: string[];
  note?: string;
}

export interface Circle {
  id: string;
  title: string;
  description: string;
  tag: string;
  memberCount: number;
  isPrivate: boolean;
  createdAt: string;
  isJoined?: boolean;
}

export interface CreateCircleInput {
  title: string;
  description: string;
  tag: string;
  isPrivate?: boolean;
  userId: string;
}

export interface CareTier {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
  actionLabel: string;
  actionUrl: string;
}

export interface CrisisResource {
  id: string;
  name: string;
  number: string;
  hint: string;
  region: string;
  available247: boolean;
  sourceUrl?: string;
}

export interface FeedbackEntry {
  id: string;
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  category: "ui" | "feature" | "bug" | "general";
  rating: number;
  message: string;
  createdAt: string;
}

export interface CreateFeedbackInput {
  senderName: string;
  senderEmail: string;
  category: "ui" | "feature" | "bug" | "general";
  rating: number;
  message: string;
}

export interface SessionUser {
  userId: string;
  name: string;
  email: string;
  signedInAt: string;
}

export interface RegisteredAccount {
  userId: string;
  name: string;
  email: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface AuthEvent {
  id: string;
  eventType: "login" | "signup" | "demo";
  userName: string;
  userEmail: string;
  notifyRecipient: string;
  emailDispatched: boolean;
  deliveryNote: string;
  createdAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
}

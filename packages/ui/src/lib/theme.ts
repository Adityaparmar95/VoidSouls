/**
 * MindSpace Design Tokens
 *
 * A calming, privacy-first design system for student emotional well-being.
 * Colors are chosen to feel safe, grounded, and non-clinical.
 */

export const mindspaceColors = {
  // Backgrounds — soft, non-stimulating
  bg: {
    primary: "bg-mindspace-bg-primary",
    secondary: "bg-mindspace-bg-secondary",
    elevated: "bg-mindspace-bg-elevated",
  },
  // Text — high contrast but soft
  text: {
    primary: "text-mindspace-text-primary",
    secondary: "text-mindspace-text-secondary",
    muted: "text-mindspace-text-muted",
    inverse: "text-mindspace-text-inverse",
  },
  // Borders — subtle, non-alarming
  border: {
    primary: "border-mindspace-border-primary",
    secondary: "border-mindspace-border-secondary",
  },
  // Semantic — calming, not alarmist
  calm: {
    bg: "bg-mindspace-calm-bg",
    text: "text-mindspace-calm-text",
    border: "border-mindspace-calm-border",
  },
  // Grounding / neutral
  grounded: {
    bg: "bg-mindspace-grounded-bg",
    text: "text-mindspace-grounded-text",
    border: "border-mindspace-grounded-border",
  },
  // Hopeful / positive (not celebratory, just gentle)
  hopeful: {
    bg: "bg-mindspace-hopeful-bg",
    text: "text-mindspace-hopeful-text",
    border: "border-mindspace-hopeful-border",
  },
  // Drained / low energy (not negative, just descriptive)
  drained: {
    bg: "bg-mindspace-drained-bg",
    text: "text-mindspace-drained-text",
    border: "border-mindspace-drained-border",
  },
  // Overwhelmed — gentle attention, not alarming
  overwhelmed: {
    bg: "bg-mindspace-overwhelmed-bg",
    text: "text-mindspace-overwhelmed-text",
    border: "border-mindspace-overwhelmed-border",
  },
  // Crisis — high visibility but not panic-inducing
  crisis: {
    bg: "bg-mindspace-crisis-bg",
    text: "text-mindspace-crisis-text",
    border: "border-mindspace-crisis-border",
  },
} as const;

export const moodDescriptors = [
  { id: "grounded", label: "Grounded", color: "grounded" },
  { id: "hopeful", label: "Hopeful", color: "hopeful" },
  { id: "calm", label: "Calm", color: "calm" },
  { id: "restless", label: "Restless", color: "drained" },
  { id: "drained", label: "Drained", color: "drained" },
  { id: "overwhelmed", label: "Overwhelmed", color: "overwhelmed" },
] as const;

export type MoodDescriptor = (typeof moodDescriptors)[number];

export const contextTags = [
  "Sleep",
  "Academics",
  "Social",
  "Finances",
  "Health",
  "Family",
  "Work",
  "Creativity",
  "Movement",
  "Nature",
] as const;

export type ContextTag = (typeof contextTags)[number];

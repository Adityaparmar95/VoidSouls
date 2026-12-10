"use client";

import React, { useId } from "react";

interface VoidSoulsLogoProps {
  size?: number;
  className?: string;
}

export function VoidSoulsLogo({ size = 38, className = "" }: VoidSoulsLogoProps) {
  const uid = useId().replace(/:/g, "");
  const gradMain = `vs-main-${uid}`;
  const gradCore = `vs-core-${uid}`;
  const gradRing = `vs-ring-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradMain} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6D28D9" />
          <stop offset="52%" stopColor="#0891B2" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id={gradCore} x1="14" y1="12" x2="34" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#E0E7FF" />
          <stop offset="100%" stopColor="#A7F3D0" />
        </linearGradient>
        <linearGradient id={gradRing} x1="8" y1="38" x2="40" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C4B5FD" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#67E8F9" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#6EE7B7" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Outer translucent prism squircle */}
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="14"
        fill={`url(#${gradMain})`}
      />
      <rect
        x="4"
        y="4"
        width="40"
        height="40"
        rx="13"
        stroke="white"
        strokeOpacity="0.32"
        strokeWidth="1.2"
      />

      {/* Orbital resonance ellipse */}
      <ellipse
        cx="24"
        cy="24.5"
        rx="15.5"
        ry="7.5"
        transform="rotate(-24 24 24.5)"
        stroke={`url(#${gradRing})`}
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Twin VoidSouls celestial V-wings */}
      <path
        d="M14.5 16.5C17.2 23.6 20.6 29.8 24 34.4C27.4 29.8 30.8 23.6 33.5 16.5C30.8 18.8 27.6 21.8 24 26.8C20.4 21.8 17.2 18.8 14.5 16.5Z"
        fill={`url(#${gradCore})`}
      />

      {/* Luminous soul spark node */}
      <circle cx="24" cy="14" r="2.7" fill="#FFFFFF" />
      <circle cx="24" cy="14" r="4.6" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" />
    </svg>
  );
}

export function GitHubBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}

export function InstagramBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function LinkedInBrandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

"use client";

export default function SpiderEmblem({ className = "w-6 h-6", glow = false }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${glow ? "drop-shadow-[0_0_16px_rgba(217,35,46,0.75)]" : ""}`}
      aria-hidden="true"
    >
      {/* Subtle outer ring */}
      <circle
        cx="32"
        cy="32"
        r="28"
        stroke="currentColor"
        strokeOpacity="0.28"
        strokeWidth="1.5"
      />
      {/* Stylized minimalist spider body */}
      <ellipse cx="32" cy="24" rx="4.2" ry="5" fill="currentColor" />
      <ellipse cx="32" cy="36.5" rx="6.2" ry="8.5" fill="currentColor" />
      {/* Upper legs left */}
      <path
        d="M28.5 23 L21 18 L17 11"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M27.8 27 L17.5 24.5 L12.5 18"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower legs left */}
      <path
        d="M27.2 33 L16.5 34.5 L12 42"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28 39 L19 44 L17 53"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Upper legs right */}
      <path
        d="M35.5 23 L43 18 L47 11"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36.2 27 L46.5 24.5 L51.5 18"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower legs right */}
      <path
        d="M36.8 33 L47.5 34.5 L52 42"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36 39 L45 44 L47 53"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

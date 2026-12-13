"use client";

import React from "react";

interface QuizArtworkSlotProps {
  imageUrl?: string;
  alt: string;
  variant?: "featured" | "grimoire" | "sanctuary" | "gift";
  height?: number;
}

export default function QuizArtworkSlot({
  imageUrl,
  alt,
  variant = "featured",
  height = 156,
}: QuizArtworkSlotProps) {
  if (imageUrl) {
    return (
      <div className="artwork-slot" style={{ height }}>
        <img src={imageUrl} alt={alt} className="artwork-slot-img" />
      </div>
    );
  }

  return (
    <div className="artwork-slot" style={{ height }}>
      {variant === "featured" && (
        <svg viewBox="0 0 260 150" className="artwork-slot-svg" fill="none">
          <circle cx="130" cy="75" r="54" fill="url(#slotGlow1)" />
          <path
            d="M112 42 H148 L142 56 H118 Z"
            fill="#C99E4E"
            stroke="#5A3E17"
            strokeWidth="1.5"
          />
          <rect
            x="108"
            y="56"
            width="44"
            height="64"
            rx="12"
            fill="url(#potionBody)"
            stroke="#5A3E17"
            strokeWidth="2"
          />
          <circle cx="130" cy="86" r="10" fill="#FFF4C2" opacity="0.85" />
          <path d="M72 44 L75 51 L82 54 L75 57 L72 64 L69 57 L62 54 L69 51 Z" fill="#E2C275" />
          <path d="M190 38 L192 43 L197 45 L192 47 L190 52 L188 47 L183 45 L188 43 Z" fill="#E2C275" />
          <defs>
            <radialGradient id="slotGlow1" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#E2C275" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="potionBody" x1="108" y1="56" x2="152" y2="120">
              <stop offset="0%" stopColor="#94B8E8" />
              <stop offset="100%" stopColor="#6D549C" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {variant === "grimoire" && (
        <svg viewBox="0 0 220 140" className="artwork-slot-svg" fill="none">
          <circle cx="110" cy="72" r="44" fill="#E2C275" opacity="0.2" />
          <path
            d="M66 36 L154 36 L154 108 L66 108 Z"
            rx="6"
            fill="#4B3624"
            stroke="#A67C37"
            strokeWidth="2.5"
          />
          <path d="M80 36 V108" stroke="#E2C275" strokeWidth="2" />
          <polygon
            points="118,52 123,66 138,66 126,75 130,89 118,80 106,89 110,75 98,66 113,66"
            fill="#E2C275"
          />
        </svg>
      )}

      {variant === "sanctuary" && (
        <svg viewBox="0 0 220 140" className="artwork-slot-svg" fill="none">
          <circle cx="110" cy="72" r="44" fill="#9AC4B8" opacity="0.22" />
          <path
            d="M84 64 H132 V94 C132 103 124 110 115 110 H101 C92 110 84 103 84 94 Z"
            fill="#F6EAD2"
            stroke="#5C4426"
            strokeWidth="2.2"
          />
          <path
            d="M132 72 H142 C148 72 150 78 150 83 C150 89 145 93 138 93 H132"
            stroke="#5C4426"
            strokeWidth="2.2"
          />
          <path
            d="M98 48 Q103 38 98 30 M114 48 Q119 38 114 30"
            stroke="#E2C275"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}

      {variant === "gift" && (
        <svg viewBox="0 0 220 140" className="artwork-slot-svg" fill="none">
          <circle cx="110" cy="72" r="44" fill="#E89CA4" opacity="0.22" />
          <rect
            x="76"
            y="58"
            width="68"
            height="48"
            rx="6"
            fill="#B84A4E"
            stroke="#5A2225"
            strokeWidth="2.2"
          />
          <rect
            x="72"
            y="46"
            width="76"
            height="14"
            rx="4"
            fill="#D4666A"
            stroke="#5A2225"
            strokeWidth="2.2"
          />
          <path d="M110 46 V106" stroke="#E2C275" strokeWidth="4" />
        </svg>
      )}
    </div>
  );
}
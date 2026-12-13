"use client";

import React from "react";

export default function SanctuaryBackdrop() {
  return (
    <div className="sanctuary-backdrop" aria-hidden="true">
      <div className="sanctuary-sky" />
      <div className="sanctuary-stars" />

      {/* 左側夜空藤蔓、星辰與月相邊框 */}
      <svg
        className="vine-border vine-left"
        viewBox="0 0 180 960"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M28 0 C18 160, 72 280, 36 450 C6 590, 68 740, 26 960"
          stroke="url(#vineGold)"
          strokeWidth="2.2"
          opacity="0.72"
        />
        <path
          d="M42 150 C88 125, 118 148, 134 118"
          stroke="url(#vineGold)"
          strokeWidth="1.6"
          opacity="0.6"
        />
        <path
          d="M48 410 C98 388, 126 418, 146 392"
          stroke="url(#vineGold)"
          strokeWidth="1.6"
          opacity="0.6"
        />
        <path
          d="M36 690 C84 668, 112 694, 132 670"
          stroke="url(#vineGold)"
          strokeWidth="1.6"
          opacity="0.6"
        />
        {/* 月牙與星芒 */}
        <path
          d="M78 68 C58 72, 46 89, 48 109 C50 128, 66 142, 85 141 C72 146, 56 142, 46 130 C35 117, 36 96, 48 82 C56 73, 67 69, 78 68 Z"
          fill="#FFE8A3"
          opacity="0.8"
        />
        <circle cx="136" cy="116" r="4" fill="#FFE8A3" opacity="0.85" />
        <circle cx="148" cy="390" r="3.5" fill="#D8E7FF" opacity="0.8" />
        <circle cx="96" cy="540" r="3" fill="#FFE8A3" opacity="0.75" />
        <circle cx="134" cy="668" r="4" fill="#FFE8A3" opacity="0.85" />
        <defs>
          <linearGradient id="vineGold" x1="0" y1="0" x2="0" y2="960">
            <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#E2C275" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#A67C37" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      {/* 右側夜空藤蔓、星辰與月相邊框 */}
      <svg
        className="vine-border vine-right"
        viewBox="0 0 180 960"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M152 0 C162 160, 108 280, 144 450 C174 590, 112 740, 154 960"
          stroke="url(#vineGoldR)"
          strokeWidth="2.2"
          opacity="0.72"
        />
        <path
          d="M138 150 C92 125, 62 148, 46 118"
          stroke="url(#vineGoldR)"
          strokeWidth="1.6"
          opacity="0.6"
        />
        <path
          d="M132 410 C82 388, 54 418, 34 392"
          stroke="url(#vineGoldR)"
          strokeWidth="1.6"
          opacity="0.6"
        />
        <path
          d="M144 690 C96 668, 68 694, 48 670"
          stroke="url(#vineGoldR)"
          strokeWidth="1.6"
          opacity="0.6"
        />
        <path
          d="M102 68 C122 72, 134 89, 132 109 C130 128, 114 142, 95 141 C108 146, 124 142, 134 130 C145 117, 144 96, 132 82 C124 73, 113 69, 102 68 Z"
          fill="#FFE8A3"
          opacity="0.8"
        />
        <circle cx="44" cy="116" r="4" fill="#FFE8A3" opacity="0.85" />
        <circle cx="32" cy="390" r="3.5" fill="#D8E7FF" opacity="0.8" />
        <circle cx="84" cy="540" r="3" fill="#FFE8A3" opacity="0.75" />
        <circle cx="46" cy="668" r="4" fill="#FFE8A3" opacity="0.85" />
        <defs>
          <linearGradient id="vineGoldR" x1="0" y1="0" x2="0" y2="960">
            <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#E2C275" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#A67C37" stopOpacity="0.2" />
          </linearGradient>
        </defs>
      </svg>

      {/* 漂浮秘境螢火蟲 */}
      <div className="fireflies">
        <span className="firefly f1" />
        <span className="firefly f2" />
        <span className="firefly f3" />
        <span className="firefly f4" />
        <span className="firefly f5" />
        <span className="firefly f6" />
      </div>

      {/* 底部夜光秘境花海 */}
      <svg
        className="sanctuary-meadow"
        viewBox="0 0 1440 280"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="meadowBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#162442" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#070B14" stopOpacity="1" />
          </linearGradient>
          <radialGradient id="flowerAura" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor="#FFE8A3" stopOpacity="0.9" />
            <stop offset="60%" stopColor="#93B8F2" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#6D4FA8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d="M0 155 Q 280 95, 580 145 T 1140 125 T 1440 150 L 1440 280 L 0 280 Z"
          fill="url(#meadowBack)"
        />
        {[
          { cx: 120, cy: 145, r: 18 },
          { cx: 260, cy: 125, r: 22 },
          { cx: 440, cy: 152, r: 16 },
          { cx: 720, cy: 142, r: 15 },
          { cx: 990, cy: 136, r: 19 },
          { cx: 1210, cy: 122, r: 23 },
          { cx: 1350, cy: 148, r: 17 },
        ].map((f, idx) => (
          <g key={idx}>
            <circle cx={f.cx} cy={f.cy} r={f.r * 1.4} fill="url(#flowerAura)" />
            <circle cx={f.cx} cy={f.cy} r={f.r * 0.2} fill="#FFF7D6" />
          </g>
        ))}
      </svg>
    </div>
  );
}
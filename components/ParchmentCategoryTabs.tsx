"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { QuizCategory } from "@/types/quiz";

export const QUIZ_CATEGORIES: QuizCategory[] = [
  "全部卷軸",
  "熱門占卜",
  "靈魂氣味",
  "性格解碼",
  "品牌特展",
];

interface ParchmentCategoryTabsProps {
  active: QuizCategory;
  onChange: (next: QuizCategory, direction: 1 | -1) => void;
  items?: QuizCategory[];
}

export default function ParchmentCategoryTabs({
  active,
  onChange,
  items = QUIZ_CATEGORIES,
}: ParchmentCategoryTabsProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState({
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    ready: false,
  });

  const syncIndicator = useCallback(() => {
    const container = containerRef.current;
    const activeBtn = btnRefs.current[active];
    if (!container || !activeBtn) return;

    const cRect = container.getBoundingClientRect();
    const bRect = activeBtn.getBoundingClientRect();

    setIndicator({
      x: bRect.left - cRect.left,
      y: bRect.top - cRect.top,
      w: bRect.width,
      h: bRect.height,
      ready: true,
    });
  }, [active]);

  useLayoutEffect(() => {
    syncIndicator();
  }, [syncIndicator, items]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => syncIndicator());
    ro.observe(container);
    return () => ro.disconnect();
  }, [syncIndicator]);

  const handlePointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    cat: QuizCategory
  ) => {
    if (cat === active || e.pointerType !== "mouse") return;
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 2.5;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 1.5;
    btn.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "translate3d(0, 0, 0)";
  };

  const handleSelect = (next: QuizCategory) => {
    if (next === active) return;
    const prevIdx = items.indexOf(active);
    const nextIdx = items.indexOf(next);
    const direction: 1 | -1 = nextIdx >= prevIdx ? 1 : -1;
    onChange(next, direction);
  };

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="占卜卷軸分類"
      className="parchment-tabs"
    >
      <span
        aria-hidden="true"
        className="parchment-tab-indicator"
        style={{
          width: indicator.w,
          height: indicator.h,
          opacity: indicator.ready ? 1 : 0,
          transform: `translate3d(${indicator.x}px, ${indicator.y}px, 0)`,
        }}
      />

      {items.map((cat) => {
        const isSelected = cat === active;
        return (
          <button
            key={cat}
            ref={(el) => {
              btnRefs.current[cat] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className="parchment-tab-btn"
            onPointerMove={(e) => handlePointerMove(e, cat)}
            onPointerLeave={handlePointerLeave}
            onClick={() => handleSelect(cat)}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
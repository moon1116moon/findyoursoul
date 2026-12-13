"use client";

import React, { useCallback, useEffect, useState } from "react";
import { QuizDoc, QuizResultItem } from "@/types/quiz";

export const STARRY_RESULT_BG_URL =
  "https://res.cloudinary.com/vzwvoik9/image/upload/v1797055786/%E9%9D%88%E9%AD%82%E5%8D%A0%E5%8D%9C%E5%AE%A4%E6%98%9F%E5%A4%9C%E7%A7%98%E5%A2%83.png";

const CARD_W = 1080;
const CARD_H = 1440;

const DEFAULT_SOULMATE_NOTES: Record<string, string> = {
  裝著星光的音樂盒: "不必多說什麼，光是在同一個安靜房間就很有默契",
  永不熄滅的壁爐火種: "一個負責點亮微光、一個負責穩穩走遠，越聊越安心",
  通往未知秘境的銀鑰匙: "總能一起推開新風景，把平凡日子變成小小冒險",
  冬夜不凋的秘境花冠: "懂得替彼此留住細膩時刻，連沉默都帶著溫度",
};

const DEFAULT_CLASH_NOTES: Record<string, string> = {
  裝著星光的音樂盒: "節奏一快就容易各自安靜，需要多一點溫柔翻譯",
  永不熄滅的壁爐火種: "兩團火靠得太近時既炙熱又考驗默契，一碰就亮",
  通往未知秘境的銀鑰匙: "一個想定下來、一個想往外走，像風與燈火的拉扯",
  冬夜不凋的秘境花冠: "看事情的角度很不一樣，卻常常擦出意想不到的火花",
};

function getSoulmateLine(result: QuizResultItem): string {
  const note =
    result.soulmateNote?.trim() ||
    DEFAULT_SOULMATE_NOTES[result.soulmateTitle] ||
    "頻率相近的靈魂，光靠眼神就能讀懂彼此的微光";
  return `✦ 最佳共鳴夥伴：${result.soulmateTitle} —— ${note}`;
}

function getClashLine(result: QuizResultItem): string {
  const note =
    result.clashNote?.trim() ||
    DEFAULT_CLASH_NOTES[result.clashTitle] ||
    "截然不同的氣場，靠近時總會激起意想不到的波瀾";
  return `✦ 容易燃出火花：${result.clashTitle} —— ${note}`;
}

function loadCorsImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  if (!text) return [];
  const paragraphs = text.split("\n");
  const lines: string[] = [];

  for (const para of paragraphs) {
    let current = "";
    for (const ch of para) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function renderResultCardToCanvas(
  canvas: HTMLCanvasElement,
  quiz: QuizDoc,
  result: QuizResultItem
): Promise<void> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  canvas.width = CARD_W;
  canvas.height = CARD_H;

  // 1. 底圖
  const bgImg = await loadCorsImage(STARRY_RESULT_BG_URL);
  if (bgImg) {
    ctx.drawImage(bgImg, 0, 0, CARD_W, CARD_H);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, CARD_H);
    grad.addColorStop(0, "#0b132b");
    grad.addColorStop(1, "#1c2541");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
  }

  const innerLeft = 188;
  const innerWidth = CARD_W - innerLeft * 2;
  const centerX = CARD_W / 2;

  // 2. 頂部標題
  ctx.textAlign = "center";
  ctx.fillStyle = "#8c6223";
  ctx.font = "700 24px 'Noto Serif TC', serif";
  ctx.fillText("✦  你的命定占卜結果  ✦", centerX, 344);

  ctx.fillStyle = "#7d1d20";
  ctx.font = "900 42px 'Noto Serif TC', serif";
  const titleLines = wrapLines(ctx, result.title, innerWidth - 16);
  let cursorY = 400;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, centerX, cursorY);
    cursorY += 52;
  }

  if (result.subtitle) {
    ctx.fillStyle = "#5b4a36";
    ctx.font = "600 22px 'Noto Serif TC', serif";
    const subLines = wrapLines(ctx, result.subtitle, innerWidth - 32);
    for (const line of subLines.slice(0, 2)) {
      ctx.fillText(line, centerX, cursorY);
      cursorY += 30;
    }
    cursorY += 8;
  }

  // 3. 插畫
  if (result.resultImage) {
    const giftImg = await loadCorsImage(result.resultImage);
    if (giftImg) {
      const maxW = 360;
      const maxH = 210;
      const scale = Math.min(maxW / giftImg.width, maxH / giftImg.height);
      const dw = giftImg.width * scale;
      const dh = giftImg.height * scale;
      const dx = centerX - dw / 2;
      const dy = cursorY + 4;

      ctx.save();
      ctx.shadowColor = "rgba(58, 36, 12, 0.28)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 9;
      ctx.drawImage(giftImg, dx, dy, dw, dh);
      ctx.restore();

      cursorY = dy + dh + 16;
    }
  } else {
    cursorY += 8;
  }

  // 標籤
  if (result.keywords?.length) {
    ctx.font = "700 18.5px 'Noto Serif TC', serif";
    const padX = 14;
    const gap = 10;
    const pillH = 32;
    const tags = result.keywords.slice(0, 4).map((kw) => {
      const label = `#${kw}`;
      return { label, w: ctx.measureText(label).width + padX * 2 };
    });
    const totalW =
      tags.reduce((sum, t) => sum + t.w, 0) + gap * (tags.length - 1);
    let tx = centerX - totalW / 2;

    for (const tag of tags) {
      ctx.save();
      drawRoundedRect(ctx, tx, cursorY, tag.w, pillH, 999);
      ctx.fillStyle = "rgba(255, 250, 238, 0.78)";
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(182, 137, 60, 0.5)";
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#5d431d";
      ctx.fillText(tag.label, tx + tag.w / 2, cursorY + pillH / 2 + 1);
      ctx.restore();
      tx += tag.w + gap;
    }
    ctx.textBaseline = "alphabetic";
    cursorY += pillH + 16;
  }

  // 4. 三段解析
  const sections = [
    { label: "✦ 靈魂內在特質", body: result.innerEssence },
    { label: "✦ 朋友眼中的你", body: result.throughOthersEyes },
    { label: "✦ 魔法處方箋", body: result.prescription },
  ];

  const boxX = innerLeft + 8;
  const boxW = innerWidth - 16;
  const textMaxW = boxW - 40;

  for (const sec of sections) {
    ctx.font = "400 19.5px 'Noto Serif TC', serif";
    const lines = wrapLines(ctx, sec.body || "", textMaxW);
    const boxH = 48 + lines.length * 28;

    if (cursorY + boxH > 1130) break;

    ctx.save();
    drawRoundedRect(ctx, boxX, cursorY, boxW, boxH, 14);
    ctx.fillStyle = "rgba(255, 250, 238, 0.74)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(182, 137, 60, 0.42)";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#4b3822";
    ctx.font = "800 21.5px 'Noto Serif TC', serif";
    ctx.fillText(sec.label, boxX + 20, cursorY + 30);

    ctx.fillStyle = "#2b2015";
    ctx.font = "400 19.5px 'Noto Serif TC', serif";
    let lineY = cursorY + 58;
    for (const l of lines) {
      ctx.fillText(l, boxX + 20, lineY);
      lineY += 28;
    }
    ctx.restore();

    cursorY += boxH + 11;
  }

  // 5. 底部共鳴夥伴
  const line1 = getSoulmateLine(result);
  const line2 = getClashLine(result);
  ctx.font = "600 18.5px 'Noto Serif TC', serif";
  const maxPairW = Math.min(
    innerWidth - 20,
    Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width)
  );
  const pairStartX = centerX - maxPairW / 2;

  ctx.textAlign = "left";
  ctx.fillStyle = "#4a361f";
  ctx.fillText(line1, pairStartX, 1172, maxPairW);
  ctx.fillText(line2, pairStartX, 1204, maxPairW);

  // 6. 底部題名
  ctx.textAlign = "center";
  ctx.fillStyle = "#6d583c";
  ctx.font = "600 18px 'Noto Serif TC', serif";
  ctx.fillText(`《${quiz.title}》`, centerX, 1252);
}

interface ResultShareCardProps {
  quiz: QuizDoc;
  result: QuizResultItem;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export default function ResultShareCard({
  quiz,
  result,
  canvasRef,
}: ResultShareCardProps) {
  const [rendering, setRendering] = useState(false);

  const rebuildCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setRendering(true);
    try {
      await renderResultCardToCanvas(canvas, quiz, result);
    } finally {
      setRendering(false);
    }
  }, [canvasRef, quiz, result]);

  useEffect(() => {
    rebuildCanvas();
  }, [rebuildCanvas]);

  const handleDownloadPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await renderResultCardToCanvas(canvas, quiz, result);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${quiz.slug}-${result.key || "result"}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, "image/png");
  };

  const soulmateLine = getSoulmateLine(result);
  const clashLine = getClashLine(result);

  return (
    <div style={{ marginBottom: 22 }}>
      {/* 網頁原生渲染結果卡：等比、滿版、完全落在星夜底圖上 */}
      <div
        style={{
          position: "relative",
          maxWidth: 480,
          margin: "0 auto",
          borderRadius: 16,
          overflow: "hidden",
          border: "1.5px solid rgba(182, 137, 60, 0.72)",
          boxShadow: "0 18px 40px rgba(7, 11, 22, 0.45)",
          backgroundImage: `url("${STARRY_RESULT_BG_URL}")`,
          backgroundSize: "100% 100%",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          // 設定與底圖 1080:1440 相同的黃金比例 (3:4)，絕不縱向拉伸變形
          aspectRatio: "1080 / 1440",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          // 頂部與底部精準避開星空拱門與卷軸軸心，內容集中在羊皮紙中央
          padding: "24.5% 15% 13.5%",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            height: "100%",
          }}
        >
          {/* 頂部標題區 */}
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "clamp(10.5px, 2.8vw, 12.5px)",
                fontWeight: 800,
                color: "#8c6223",
                letterSpacing: "0.14em",
                marginBottom: "1%",
              }}
            >
              ✦ 你的命定占卜結果 ✦
            </div>

            <h2
              style={{
                margin: "0 0 1%",
                fontSize: "clamp(17px, 4.8vw, 25px)",
                fontWeight: 900,
                lineHeight: 1.25,
                color: "#7d1d20",
                textWrap: "balance",
              }}
            >
              {result.title}
            </h2>

            {result.subtitle && (
              <p
                style={{
                  margin: "0 auto 2%",
                  maxWidth: 320,
                  fontSize: "clamp(10.5px, 2.7vw, 13px)",
                  fontWeight: 600,
                  color: "#5b4a36",
                  lineHeight: 1.4,
                  textWrap: "balance",
                }}
              >
                {result.subtitle}
              </p>
            )}

            {/* 插畫 */}
            {result.resultImage && (
              <div
                style={{
                  maxHeight: "clamp(90px, 17vh, 124px)",
                  margin: "1% auto 2%",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <img
                  src={result.resultImage}
                  alt={result.title}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                    display: "block",
                    borderRadius: 8,
                    filter: "drop-shadow(0 6px 12px rgba(58, 36, 12, 0.22))",
                  }}
                />
              </div>
            )}

            {/* 標籤 */}
            {result.keywords?.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: "4px",
                  marginBottom: "2%",
                }}
              >
                {result.keywords.slice(0, 4).map((kw) => (
                  <span
                    key={kw}
                    style={{
                      fontSize: "clamp(9.5px, 2.5vw, 11px)",
                      fontWeight: 700,
                      color: "#5d431d",
                      padding: "1px 7px",
                      borderRadius: 999,
                      background: "rgba(255, 250, 238, 0.74)",
                      border: "1px solid rgba(182, 137, 60, 0.4)",
                    }}
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* 三段解析區 */}
          <div style={{ display: "flex", flexDirection: "column", gap: "2.5%" }}>
            {[
              { title: "✦ 靈魂內在特質", content: result.innerEssence },
              { title: "✦ 朋友眼中的你", content: result.throughOthersEyes },
              { title: "✦ 魔法處方箋", content: result.prescription },
            ].map((sec, idx) => (
              <div
                key={idx}
                style={{
                  padding: "2% 3%",
                  borderRadius: 10,
                  background: "rgba(255, 250, 238, 0.74)",
                  border: "1px solid rgba(182, 137, 60, 0.36)",
                }}
              >
                <div
                  style={{
                    fontSize: "clamp(11px, 2.8vw, 13.5px)",
                    fontWeight: 900,
                    color: "#4b3822",
                    marginBottom: "1px",
                  }}
                >
                  {sec.title}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: "clamp(10px, 2.6vw, 12.5px)",
                    lineHeight: 1.5,
                    color: "#2b2015",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {sec.content}
                </p>
              </div>
            ))}
          </div>

          {/* 底部共鳴與題名 */}
          <div style={{ marginTop: "2%", textAlign: "center" }}>
            <div
              style={{
                display: "inline-block",
                textAlign: "left",
                fontSize: "clamp(9.5px, 2.5vw, 12px)",
                fontWeight: 600,
                lineHeight: 1.55,
                color: "#4a361f",
              }}
            >
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {soulmateLine}
              </div>
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {clashLine}
              </div>
            </div>
            <div
              style={{
                marginTop: "1.5%",
                fontSize: "clamp(9.5px, 2.5vw, 11px)",
                fontWeight: 600,
                color: "#6d583c",
              }}
            >
              《{quiz.title}》
            </div>
          </div>
        </div>
      </div>

      {/* Canvas 僅在背景作高畫質 PNG 繪製下載，網頁前端不顯示，避免 Safari 破圖 */}
      <canvas ref={canvasRef} style={{ display: "none" }} aria-hidden="true" />

      <div style={{ marginTop: 14, textAlign: "center" }}>
        <button
          type="button"
          className="btn-parchment"
          disabled={rendering}
          onClick={handleDownloadPng}
          style={{ fontSize: 13 }}
        >
          {rendering ? "繪製圖卡中..." : "⬇ 下載典藏結果圖卡（PNG）"}
        </button>
      </div>
    </div>
  );
}
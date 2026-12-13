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
  冬夜不凋的秘境花冠: "看事情的角度很不一樣，卻常常擦出意想不到的花花",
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
    <div className="result-card-container" style={{ width: "100%", maxWidth: 1040, margin: "0 auto", padding: "12px 16px" }}>
      {/* 
        高階響應式排版：
        - 桌面端：左側展示完整卷軸，右側懸浮操作區與導引（防止桌面端空洞或過長截斷）
        - 行動端：滿版卷軸自然滾動，操作按鈕自然跟在下方
      */}
      <div
        className="responsive-layout"
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          justifyContent: "center",
          alignItems: "flex-start",
          gap: 24,
        }}
      >
        {/* 左側 / 中央：卷軸本體 */}
        <div
          className="scroll-card-body"
          style={{
            flex: "1 1 480px",
            maxWidth: 520,
            width: "100%",
            position: "relative",
            borderRadius: 18,
            overflow: "hidden",
            border: "1.5px solid rgba(182, 137, 60, 0.72)",
            boxShadow: "0 22px 50px rgba(7, 11, 22, 0.5)",
            background: "linear-gradient(180deg, #131c38 0%, #0d1428 100%)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* 1. 頂部星空拱門區 (固定高度與比例) */}
          <div
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "1080 / 312",
              backgroundImage: `url("${STARRY_RESULT_BG_URL}")`,
              backgroundSize: "100% auto",
              backgroundPosition: "top center",
              backgroundRepeat: "no-repeat",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              paddingBottom: "8px",
            }}
          >
            <div
              style={{
                textAlign: "center",
                fontSize: "clamp(11px, 2.6vw, 13px)",
                fontWeight: 800,
                color: "#E2C275",
                letterSpacing: "0.15em",
                marginBottom: 4,
              }}
            >
              ✦ 你的命定占卜結果 ✦
            </div>
          </div>

          {/* 2. 中段羊皮紙內容區 (高度 auto 自適應！絕不截斷，文字再多都能自然長高) */}
          <div
            style={{
              width: "100%",
              backgroundImage: `url("${STARRY_RESULT_BG_URL}")`,
              backgroundSize: "100% auto",
              backgroundPosition: "center 22%",
              padding: "0 clamp(20px, 6vw, 36px) 16px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ textAlign: "center" }}>
              <h2
                style={{
                  margin: "4px 0 10px",
                  fontSize: "clamp(20px, 5.2vw, 26px)",
                  fontWeight: 900,
                  lineHeight: 1.35,
                  color: "#7d1d20",
                  textWrap: "balance",
                }}
              >
                {result.title}
              </h2>

              {result.subtitle && (
                <p
                  style={{
                    margin: "0 auto 16px",
                    maxWidth: 420,
                    fontSize: "clamp(12px, 3vw, 13.5px)",
                    fontWeight: 600,
                    color: "#5b4a36",
                    lineHeight: 1.5,
                    textWrap: "balance",
                  }}
                >
                  {result.subtitle}
                </p>
              )}

              {/* 結果插畫 */}
              {result.resultImage && (
                <div
                  style={{
                    maxWidth: 240,
                    margin: "4px auto 16px",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={result.resultImage}
                    alt={result.title}
                    style={{
                      maxWidth: "100%",
                      maxHeight: 140,
                      width: "auto",
                      height: "auto",
                      objectFit: "contain",
                      display: "block",
                      borderRadius: 10,
                      filter: "drop-shadow(0 8px 16px rgba(58, 36, 12, 0.25))",
                    }}
                  />
                </div>
              )}

              {/* 關鍵字標籤 */}
              {result.keywords?.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 6,
                    marginBottom: 16,
                  }}
                >
                  {result.keywords.slice(0, 4).map((kw) => (
                    <span
                      key={kw}
                      style={{
                        fontSize: "clamp(10.5px, 2.5vw, 11.5px)",
                        fontWeight: 700,
                        color: "#5d431d",
                        padding: "2px 10px",
                        borderRadius: 999,
                        background: "rgba(255, 250, 238, 0.8)",
                        border: "1px solid rgba(182, 137, 60, 0.45)",
                      }}
                    >
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* 三大解析區塊 */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  background: "rgba(255, 250, 238, 0.82)",
                  border: "1px solid rgba(182, 137, 60, 0.38)",
                }}
              >
                <div style={{ fontSize: "clamp(13px, 3.2vw, 14.5px)", fontWeight: 900, color: "#4b3822", marginBottom: 5 }}>
                  ✦ 靈魂內在特質
                </div>
                <p style={{ margin: 0, fontSize: "clamp(12.5px, 2.8vw, 13.5px)", lineHeight: 1.6, color: "#2b2015" }}>
                  {result.innerEssence}
                </p>
              </div>

              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  background: "rgba(255, 250, 238, 0.82)",
                  border: "1px solid rgba(182, 137, 60, 0.38)",
                }}
              >
                <div style={{ fontSize: "clamp(13px, 3.2vw, 14.5px)", fontWeight: 900, color: "#4b3822", marginBottom: 5 }}>
                  ✦ 朋友眼中的你
                </div>
                <p style={{ margin: 0, fontSize: "clamp(12.5px, 2.8vw, 13.5px)", lineHeight: 1.6, color: "#2b2015" }}>
                  {result.throughOthersEyes}
                </p>
              </div>

              <div
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  background: "rgba(255, 250, 238, 0.82)",
                  border: "1px solid rgba(182, 137, 60, 0.38)",
                }}
              >
                <div style={{ fontSize: "clamp(13px, 3.2vw, 14.5px)", fontWeight: 900, color: "#4b3822", marginBottom: 5 }}>
                  ✦ 魔法處方箋
                </div>
                <p style={{ margin: 0, fontSize: "clamp(12.5px, 2.8vw, 13.5px)", lineHeight: 1.6, color: "#2b2015" }}>
                  {result.prescription}
                </p>
              </div>

              {/* 底部夥伴與共鳴 */}
              <div style={{ marginTop: 10, textAlign: "center" }}>
                <div
                  style={{
                    display: "inline-block",
                    textAlign: "left",
                    fontSize: "clamp(11.5px, 2.5vw, 12.5px)",
                    fontWeight: 600,
                    lineHeight: 1.7,
                    color: "#4a361f",
                  }}
                >
                  <div style={{ marginBottom: 2 }}>{soulmateLine}</div>
                  <div>{clashLine}</div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. 底部卷軸收尾區 */}
          <div
            aria-hidden="true"
            style={{
              width: "100%",
              aspectRatio: "1080 / 168",
              backgroundImage: `url("${STARRY_RESULT_BG_URL}")`,
              backgroundSize: "100% auto",
              backgroundPosition: "bottom center",
              backgroundRepeat: "no-repeat",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              paddingBottom: "8px",
            }}
          >
            <span style={{ fontSize: 12, color: "#6d583c", fontWeight: 600 }}>
              《{quiz.title}》
            </span>
          </div>
        </div>

        {/* 右側 / 下方：功能按鈕控制區 (桌面端置右、行動端置下) */}
        <div
          className="actions-side-panel"
          style={{
            flex: "1 1 280px",
            maxWidth: 360,
            width: "100%",
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: "8px 0",
          }}
        >
          <button
            type="button"
            className="btn-parchment"
            disabled={rendering}
            onClick={handleDownloadPng}
            style={{
              width: "100%",
              padding: "14px 20px",
              fontSize: 14.5,
              fontWeight: 700,
              borderRadius: 12,
              background: "rgba(255, 251, 242, 0.9)",
              border: "1.5px solid #b6893c",
              color: "#4b3822",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              cursor: "pointer",
              transition: "transform 0.15s ease",
            }}
          >
            {rendering ? "繪製圖卡中..." : "⬇ 下載典藏結果圖卡 (PNG)"}
          </button>
        </div>
      </div>

      {/* 純背景畫布：僅用於下載，前端不呈現，絕不影響版面 */}
      <canvas ref={canvasRef} style={{ display: "none" }} aria-hidden="true" />
    </div>
  );
}
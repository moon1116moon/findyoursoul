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

  canvas.width = CARD_W;
  canvas.height = CARD_H;

  // 1. 底圖（星夜秘境書卷）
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

  // 2. 頂部標示與結果主標題
  ctx.textAlign = "center";
  ctx.fillStyle = "#8c6223";
  ctx.font = "700 25px 'Noto Serif TC', serif";
  ctx.fillText("✦  你的命定占卜結果  ✦", centerX, 345);

  ctx.fillStyle = "#7d1d20";
  ctx.font = "900 42px 'Noto Serif TC', serif";
  const titleLines = wrapLines(ctx, result.title, innerWidth - 16);
  let cursorY = 404;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, centerX, cursorY);
    cursorY += 54;
  }

  if (result.subtitle) {
    ctx.fillStyle = "#5b4a36";
    ctx.font = "600 24px 'Noto Serif TC', serif";
    const subLines = wrapLines(ctx, result.subtitle, innerWidth - 24);
    for (const line of subLines.slice(0, 2)) {
      ctx.fillText(line, centerX, cursorY + 2);
      cursorY += 32;
    }
    cursorY += 10;
  }

  // 3. 浮貼於羊皮紙上的禮物插畫（無深色底框、無硬邊框，帶柔和落地投影）
  if (result.resultImage) {
    const giftImg = await loadCorsImage(result.resultImage);
    if (giftImg) {
      const maxW = 400;
      const maxH = 240;
      const scale = Math.min(maxW / giftImg.width, maxH / giftImg.height);
      const dw = giftImg.width * scale;
      const dh = giftImg.height * scale;
      const dx = centerX - dw / 2;
      const dy = cursorY + 6;

      ctx.save();
      ctx.shadowColor = "rgba(58, 36, 12, 0.28)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 9;
      ctx.drawImage(giftImg, dx, dy, dw, dh);
      ctx.restore();

      cursorY = dy + dh + 18;
    }
  } else {
    cursorY += 10;
  }

  // 4. 三段解析圓角卡片
  const sections = [
    { label: "✦ 靈魂內在特質", body: result.innerEssence },
    { label: "✦ 朋友眼中的你", body: result.throughOthersEyes },
    { label: "✦ 魔法處方箋", body: result.prescription },
  ];

  const boxX = innerLeft + 8;
  const boxW = innerWidth - 16;
  const textMaxW = boxW - 40;

  for (const sec of sections) {
    ctx.font = "400 20.5px 'Noto Serif TC', serif";
    const lines = wrapLines(ctx, sec.body || "", textMaxW);
    const boxH = 50 + lines.length * 30;

    if (cursorY + boxH > 1110) break;

    ctx.save();
    drawRoundedRect(ctx, boxX, cursorY, boxW, boxH, 14);
    ctx.fillStyle = "rgba(255, 250, 238, 0.72)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(182, 137, 60, 0.42)";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#4b3822";
    ctx.font = "800 22.5px 'Noto Serif TC', serif";
    ctx.fillText(sec.label, boxX + 20, cursorY + 32);

    ctx.fillStyle = "#2b2015";
    ctx.font = "400 20.5px 'Noto Serif TC', serif";
    let lineY = cursorY + 62;
    for (const l of lines) {
      ctx.fillText(l, boxX + 20, lineY);
      lineY += 30;
    }
    ctx.restore();

    cursorY += boxH + 12;
  }

  // 5. 底部偏中間的詩意一句話註解（無外框、整組置中但兩行起頭對齊）
  const line1 = getSoulmateLine(result);
  const line2 = getClashLine(result);
  ctx.font = "600 19px 'Noto Serif TC', serif";
  const maxPairW = Math.min(
    innerWidth - 20,
    Math.max(ctx.measureText(line1).width, ctx.measureText(line2).width)
  );
  const pairStartX = centerX - maxPairW / 2;

  ctx.textAlign = "left";
  ctx.fillStyle = "#4a361f";
  ctx.fillText(line1, pairStartX, 1168, maxPairW);
  ctx.fillText(line2, pairStartX, 1202, maxPairW);

  // 6. 卷軸底部小字題名
  ctx.textAlign = "center";
  ctx.fillStyle = "#6d583c";
  ctx.font = "600 18.5px 'Noto Serif TC', serif";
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
      {/* 星夜秘境羊皮書卷結果卡（三段式裁切：頂部星夜拱門與底部卷軸永不縱向拉長變形） */}
      <div
        style={{
          position: "relative",
          maxWidth: 560,
          margin: "0 auto",
          borderRadius: 16,
          overflow: "hidden",
          border: "1.5px solid rgba(182, 137, 60, 0.72)",
          boxShadow: "0 18px 40px rgba(7, 11, 22, 0.45)",
          background:
            "linear-gradient(180deg, #f3e6cb 0%, #f6ecd7 50%, #efe0c1 100%)",
        }}
      >
        {/* 1. 頂部星夜拱門（鎖定原圖 y: 0..312 的自然比例 1080:312，完全不疊字、不變形） */}
        <div
          aria-hidden="true"
          style={{
            width: "100%",
            aspectRatio: "1080 / 312",
            backgroundImage: `url("${STARRY_RESULT_BG_URL}")`,
            backgroundSize: "100% auto",
            backgroundPosition: "top center",
            backgroundRepeat: "no-repeat",
          }}
        />

        {/* 2. 中段羊皮紙內容區（一般文件流，手機與桌機都有穩定內距） */}
        <div
          style={{
            padding: "14px clamp(18px, 5vw, 38px) 16px",
            borderLeft: "10px solid rgba(25, 38, 69, 0.9)",
            borderRight: "10px solid rgba(25, 38, 69, 0.9)",
            boxShadow:
              "inset 2px 0 0 rgba(182, 137, 60, 0.68), inset -2px 0 0 rgba(182, 137, 60, 0.68)",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: "#8c6223",
                letterSpacing: "0.14em",
                marginBottom: 8,
              }}
            >
              ✦ 你的命定占卜結果 ✦
            </div>

            <h2
              style={{
                margin: "0 0 8px",
                fontSize: "clamp(19px, 5vw, 27px)",
                fontWeight: 900,
                lineHeight: 1.32,
                color: "#7d1d20",
                textWrap: "balance",
              }}
            >
              {result.title}
            </h2>

            {result.subtitle && (
              <p
                style={{
                  margin: "0 auto 14px",
                  maxWidth: 420,
                  fontSize: "clamp(12.5px, 3.3vw, 13.5px)",
                  fontWeight: 600,
                  color: "#5b4a36",
                  lineHeight: 1.55,
                  textWrap: "balance",
                }}
              >
                {result.subtitle}
              </p>
            )}

            {/* 浮貼於羊皮紙上的禮物插畫（無深色底框與硬邊框） */}
            {result.resultImage && (
              <div
                style={{
                  maxWidth: 230,
                  margin: "10px auto 16px",
                  display: "flex",
                  justifyContent: "center",
                }}
              >
                <img
                  src={result.resultImage}
                  alt={result.title}
                  style={{
                    maxWidth: "100%",
                    maxHeight: 156,
                    width: "auto",
                    height: "auto",
                    objectFit: "contain",
                    display: "block",
                    borderRadius: 10,
                    filter: "drop-shadow(0 8px 14px rgba(58, 36, 12, 0.26))",
                  }}
                />
              </div>
            )}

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
                {result.keywords.map((kw) => (
                  <span
                    key={kw}
                    style={{
                      fontSize: 11.5,
                      fontWeight: 700,
                      color: "#5d431d",
                      padding: "2px 9px",
                      borderRadius: 999,
                      background: "rgba(255, 250, 238, 0.78)",
                      border: "1px solid rgba(182, 137, 60, 0.45)",
                    }}
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
            <div
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "rgba(255, 250, 238, 0.78)",
                border: "1px solid rgba(182, 137, 60, 0.38)",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 900,
                  color: "#4b3822",
                  marginBottom: 4,
                }}
              >
                ✦ 靈魂內在特質
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  color: "#2b2015",
                }}
              >
                {result.innerEssence}
              </p>
            </div>

            <div
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "rgba(255, 250, 238, 0.78)",
                border: "1px solid rgba(182, 137, 60, 0.38)",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 900,
                  color: "#4b3822",
                  marginBottom: 4,
                }}
              >
                ✦ 朋友眼中的你
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  color: "#2b2015",
                }}
              >
                {result.throughOthersEyes}
              </p>
            </div>

            <div
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                background: "rgba(255, 250, 238, 0.78)",
                border: "1px solid rgba(182, 137, 60, 0.38)",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 900,
                  color: "#4b3822",
                  marginBottom: 4,
                }}
              >
                ✦ 魔法處方箋
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  color: "#2b2015",
                }}
              >
                {result.prescription}
              </p>
            </div>

            {/* 卷軸底部偏中間的詩意一句話註解（無外框、整組置中但兩行起頭對齊） */}
            <div style={{ marginTop: 12, textAlign: "center" }}>
              <div
                style={{
                  display: "inline-block",
                  textAlign: "left",
                  fontSize: 12.5,
                  fontWeight: 600,
                  lineHeight: 1.75,
                  color: "#4a361f",
                }}
              >
                <div>{soulmateLine}</div>
                <div>{clashLine}</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3. 底部卷軸收尾（鎖定原圖底部自然比例，完全不變形） */}
        <div
          aria-hidden="true"
          style={{
            width: "100%",
            aspectRatio: "1080 / 168",
            backgroundImage: `url("${STARRY_RESULT_BG_URL}")`,
            backgroundSize: "100% auto",
            backgroundPosition: "bottom center",
            backgroundRepeat: "no-repeat",
          }}
        />
      </div>

      {/* 供匯出下載與原生分享帶圖檔使用的隱藏高畫質 Canvas */}
      <canvas ref={canvasRef} style={{ display: "none" }} aria-hidden="true" />

      <div style={{ marginTop: 12, textAlign: "center" }}>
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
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
    <div className="divination-result-showcase">
      <style dangerouslySetInnerHTML={{ __html: `
        .divination-result-showcase {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          font-family: 'Noto Serif TC', serif;
          color: #2b2015;
          box-sizing: border-box;
        }

        .showcase-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 28px;
          align-items: flex-start;
          width: 100%;
        }

        /* 桌面端雙欄排版 */
        @media (min-width: 860px) {
          .showcase-grid {
            grid-template-columns: 440px 1fr;
            gap: 32px;
          }
        }

        /* 命定卡片裝飾捲軸 */
        .card-scroll-frame {
          position: relative;
          background: #0b132b;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 45px rgba(5, 9, 21, 0.48);
          border: 1.5px solid rgba(182, 137, 60, 0.65);
          display: flex;
          flex-direction: column;
        }

        .scroll-top-arch {
          aspect-ratio: 1080 / 280;
          background-image: url("${STARRY_RESULT_BG_URL}");
          background-size: 100% auto;
          background-position: top center;
          background-repeat: no-repeat;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding-bottom: 12px;
          text-align: center;
        }

        .scroll-middle-body {
          background-image: url("${STARRY_RESULT_BG_URL}");
          background-size: 100% auto;
          background-position: center 24%;
          padding: 0 32px 16px;
          box-sizing: border-box;
          text-align: center;
        }

        .scroll-bottom-roll {
          aspect-ratio: 1080 / 140;
          background-image: url("${STARRY_RESULT_BG_URL}");
          background-size: 100% auto;
          background-position: bottom center;
          background-repeat: no-repeat;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-bottom: 12px;
        }

        /* 特質解析卡片樣式 */
        .insight-card-stack {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .insight-box {
          background: rgba(255, 250, 238, 0.78);
          border: 1px solid rgba(182, 137, 60, 0.4);
          border-radius: 14px;
          padding: 16px 20px;
          box-shadow: 0 4px 14px rgba(58, 36, 12, 0.05);
          backdrop-filter: blur(4px);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .insight-box:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 18px rgba(58, 36, 12, 0.08);
        }

        .insight-box-title {
          font-size: 15.5px;
          font-weight: 900;
          color: #4b3822;
          margin-bottom: 6px;
          display: flex;
          align-items: center;
          gap: 6px;
          letter-spacing: 0.04em;
        }

        .insight-box-text {
          font-size: 14px;
          line-height: 1.65;
          color: #2b2015;
          margin: 0;
          text-align: justify;
        }

        /* 最佳夥伴與火花區塊 */
        .affinity-panel {
          background: rgba(255, 250, 238, 0.85);
          border: 1.2px solid rgba(182, 137, 60, 0.35);
          border-radius: 14px;
          padding: 14px 18px;
          box-sizing: border-box;
          font-size: 13.5px;
          line-height: 1.7;
          color: #4a361f;
        }

        /* 控制按鈕組 */
        .actions-panel {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 10px;
          width: 100%;
        }

        .btn-action-main {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 14px 24px;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 0.08em;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          box-shadow: 0 4px 12px rgba(125, 29, 32, 0.15);
        }

        .btn-action-gold {
          background: linear-gradient(180deg, #fffcf5 0%, #f6ecd5 100%);
          border: 1.5px solid #b6893c;
          color: #4b3822;
          box-shadow: 0 4px 12px rgba(182, 137, 60, 0.12);
        }

        .btn-action-gold:hover {
          background: linear-gradient(180deg, #fffbf2 0%, #ecdcb4 100%);
          transform: translateY(-1px);
        }

        .btn-action-wax {
          background: linear-gradient(135deg, #9e2a2b 0%, #7d1d20 100%);
          color: #fff8eb;
          border: 1px solid rgba(125, 29, 32, 0.4);
        }

        .btn-action-wax:hover {
          background: linear-gradient(135deg, #b03637 0%, #8c2124 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(125, 29, 32, 0.25);
        }

        .btn-action-link {
          background: transparent;
          border: none;
          color: #8c6223;
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          padding: 8px;
          transition: color 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
        }

        .btn-action-link:hover {
          color: #b6893c;
          text-decoration: underline;
        }

        .tag-pill {
          font-size: 11.5px;
          font-weight: 700;
          color: #5d431d;
          padding: 2px 10px;
          border-radius: 999px;
          background: rgba(255, 250, 238, 0.85);
          border: 1px solid rgba(182, 137, 60, 0.45);
          white-space: nowrap;
        }
      `}} />

      <div className="showcase-grid">
        {/* 左欄：命定卡片與鑰匙插畫 (卷軸外觀，手機與電腦不截斷) */}
        <div className="card-scroll-frame">
          <div className="scroll-top-arch">
            <span style={{ fontSize: "12px", fontWeight: 800, color: "#e2c275", letterSpacing: "0.15em" }}>
              ✦ 你的命定占卜結果 ✦
            </span>
          </div>

          <div className="scroll-middle-body">
            <h2 style={{
              margin: "6px 0 10px",
              fontSize: "clamp(20px, 5vw, 26px)",
              fontWeight: 900,
              lineHeight: 1.35,
              color: "#7d1d20",
              letterSpacing: "0.02em",
              textWrap: "balance"
            }}>
              {result.title}
            </h2>

            {result.subtitle && (
              <p style={{
                margin: "0 auto 16px",
                maxWidth: 360,
                fontSize: "13px",
                fontWeight: 600,
                color: "#5b4a36",
                lineHeight: 1.5,
                textWrap: "balance"
              }}>
                {result.subtitle}
              </p>
            )}

            {/* 插畫 */}
            {result.resultImage && (
              <div style={{
                maxWidth: 240,
                margin: "4px auto 16px",
                display: "flex",
                justifyContent: "center"
              }}>
                <img
                  src={result.resultImage}
                  alt={result.title}
                  style={{
                    maxWidth: "100%",
                    maxHeight: 142,
                    width: "auto",
                    height: "auto",
                    objectFit: "contain",
                    display: "block",
                    borderRadius: 12,
                    filter: "drop-shadow(0 8px 16px rgba(58, 36, 12, 0.25))"
                  }}
                />
              </div>
            )}

            {/* 標籤 */}
            {result.keywords?.length > 0 && (
              <div style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "6px",
                margin: "12px 0 4px"
              }}>
                {result.keywords.slice(0, 4).map((kw) => (
                  <span key={kw} className="tag-pill">
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="scroll-bottom-roll">
            <span style={{ fontSize: "12px", color: "#6d583c", fontWeight: 700, letterSpacing: "0.04em" }}>
              《{quiz.title}》
            </span>
          </div>
        </div>

        {/* 右欄：深度解析卡片與控制區 (電腦置右、手機順接下方) */}
        <div className="insight-card-stack">
          <div className="insight-box">
            <div className="insight-box-title">✦ 靈魂內在特質</div>
            <p className="insight-box-text">{result.innerEssence}</p>
          </div>

          <div className="insight-box">
            <div className="insight-box-title">✦ 朋友眼中的你</div>
            <p className="insight-box-text">{result.throughOthersEyes}</p>
          </div>

          <div className="insight-box">
            <div className="insight-box-title">✦ 魔法處方箋</div>
            <p className="insight-box-text">{result.prescription}</p>
          </div>

          {/* 共鳴與火花 */}
          <div className="affinity-panel">
            <div style={{ fontWeight: 800, color: "#3a2815", marginBottom: 3 }}>
              {soulmateLine}
            </div>
            <div style={{ fontWeight: 800, color: "#3a2815" }}>
              {clashLine}
            </div>
          </div>

          {/* 操作控制面板 */}
          <div className="actions-panel">
            <button
              type="button"
              className="btn-action-main btn-action-gold"
              disabled={rendering}
              onClick={handleDownloadPng}
            >
              <span>⬇</span> {rendering ? "繪製圖卡中..." : "下載典藏結果圖卡 (PNG)"}
            </button>

            {/* 點擊分享或重新占卜在 QuizRunnerClient 中管理 */}
            <div style={{ display: "none" }}>
              {/* 用於 canvas 產生的高畫質 PNG */}
              <canvas ref={canvasRef} style={{ display: "none" }} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
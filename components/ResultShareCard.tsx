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
  const [imageSrc, setImageSrc] = useState<string>(result.resultImage || "");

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
    setImageSrc(result.resultImage || "");
  }, [rebuildCanvas, result.resultImage]);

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
    <div className="divination-showcase-container">
      <style dangerouslySetInnerHTML={{ __html: `
        .divination-showcase-container {
          width: 100%;
          max-width: 1160px;
          margin: 0 auto;
          font-family: 'Noto Serif TC', serif;
          color: #2b2015;
          box-sizing: border-box;
          padding: 12px;
        }

        /* 雙欄 Responsive Grid */
        .showcase-wrapper {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
          align-items: flex-start;
          width: 100%;
        }

        @media (min-width: 860px) {
          .showcase-wrapper {
            grid-template-columns: 460px 1fr;
            gap: 32px;
          }
        }

        /* 命定卷軸本體 */
        .scroll-card-frame {
          background: #0b132b;
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 24px 55px rgba(4, 8, 20, 0.52);
          border: 1.5px solid rgba(182, 137, 60, 0.65);
          display: flex;
          flex-direction: column;
          width: 100%;
        }

        /* 頂部星夜拱門：僅佔用上方 24% 自然比例，無重複疊字 */
        .scroll-arch-header {
          position: relative;
          width: 100%;
          aspect-ratio: 1080 / 285;
          background-image: url("${STARRY_RESULT_BG_URL}");
          background-size: 100% auto;
          background-position: top center;
          background-repeat: no-repeat;
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding-bottom: 12px;
          box-sizing: border-box;
        }

        .gold-badge {
          font-size: clamp(11.5px, 2.5vw, 13px);
          font-weight: 800;
          color: #e2c275;
          letter-spacing: 0.16em;
          text-shadow: 0 1px 4px rgba(0,0,0,0.4);
        }

        /* 羊皮紙核心內容區：高度流式 auto，底圖不重複「靈魂占卜室」 */
        .scroll-parchment-content {
          background: #fdf6e6;
          background-image: linear-gradient(180deg, rgba(255, 252, 244, 0.8) 0%, rgba(246, 236, 213, 0.95) 100%);
          padding: 16px 28px 24px;
          box-sizing: border-box;
          text-align: center;
          border-left: 10px solid #141f3d;
          border-right: 10px solid #141f3d;
          box-shadow: inset 1px 0 0 rgba(182, 137, 60, 0.5), inset -1px 0 0 rgba(182, 137, 60, 0.5);
        }

        .scroll-main-title {
          margin: 0 0 10px;
          font-size: clamp(21px, 4.8vw, 27px);
          font-weight: 900;
          lineHeight: 1.35;
          color: #7d1d20;
          letter-spacing: 0.02em;
          text-wrap: balance;
        }

        .scroll-subtitle {
          margin: 0 auto 18px;
          max-width: 360px;
          font-size: clamp(12px, 2.7vw, 13.5px);
          font-weight: 600;
          color: #5b4a36;
          line-height: 1.5;
          text-wrap: balance;
        }

        /* 插畫裝飾外圈 */
        .illustration-vignette {
          max-width: 250px;
          margin: 0 auto 16px;
          display: flex;
          justify-content: center;
          align-items: center;
          position: relative;
        }

        .vignette-img {
          max-width: 100%;
          max-height: 146px;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
          border-radius: 12px;
          filter: drop-shadow(0 8px 18px rgba(58, 36, 12, 0.25));
        }

        /* 標籤群 */
        .tag-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          margin: 12px 0 4px;
        }

        .tag-capsule {
          font-size: 11.5px;
          font-weight: 700;
          color: #5d431d;
          padding: 2.5px 11px;
          border-radius: 999px;
          background: rgba(255, 250, 238, 0.9);
          border: 1px solid rgba(182, 137, 60, 0.45);
          white-space: nowrap;
        }

        /* 底部卷軸收尾 */
        .scroll-roll-bottom {
          width: 100%;
          aspect-ratio: 1080 / 144;
          background-image: url("${STARRY_RESULT_BG_URL}");
          background-size: 100% auto;
          background-position: bottom center;
          background-repeat: no-repeat;
          display: flex;
          align-items: center;
          justify-content: center;
          padding-bottom: 12px;
          box-sizing: border-box;
        }

        .book-title-tag {
          font-size: 12px;
          color: #6d583c;
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        /* 右欄解析卡片堆疊 */
        .insight-cards-wrapper {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .card-block {
          background: rgba(255, 250, 238, 0.85);
          border: 1px solid rgba(182, 137, 60, 0.38);
          border-radius: 14px;
          padding: 16px 20px;
          box-shadow: 0 5px 16px rgba(58, 36, 12, 0.04);
          backdrop-filter: blur(4px);
        }

        .card-block-header {
          font-size: 15px;
          font-weight: 900;
          color: #4b3822;
          margin-bottom: 6px;
          letter-spacing: 0.04em;
        }

        .card-block-body {
          font-size: 14px;
          line-height: 1.65;
          color: #2b2015;
          margin: 0;
          text-align: justify;
        }

        /* 共鳴夥伴區 */
        .connection-box {
          background: rgba(255, 250, 238, 0.9);
          border: 1px solid rgba(182, 137, 60, 0.35);
          border-radius: 14px;
          padding: 14px 18px;
          box-sizing: border-box;
          font-size: 13.5px;
          line-height: 1.68;
          color: #4a361f;
        }

        .connection-item {
          font-weight: 700;
          color: #3a2815;
        }

        /* 按鈕群 */
        .action-button-group {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 8px;
          width: 100%;
        }

        .btn-universal {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 14px 24px;
          font-size: 15px;
          font-weight: 800;
          letter-spacing: 0.06em;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
        }

        .btn-universal-gold {
          background: linear-gradient(180deg, #fffcf5 0%, #f6ecd5 100%);
          border: 1.5px solid #b6893c;
          color: #4b3822;
          box-shadow: 0 4px 12px rgba(182, 137, 60, 0.12);
        }

        .btn-universal-gold:hover {
          background: linear-gradient(180deg, #fffbf2 0%, #ecdcb4 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(182, 137, 60, 0.2);
        }

        .btn-universal-wax {
          background: linear-gradient(135deg, #9e2a2b 0%, #7d1d20 100%);
          color: #fff8eb;
          border: 1px solid rgba(125, 29, 32, 0.4);
          box-shadow: 0 4px 12px rgba(125, 29, 32, 0.15);
        }

        .btn-universal-wax:hover {
          background: linear-gradient(135deg, #b03637 0%, #8c2124 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 18px rgba(125, 29, 32, 0.25);
        }
      `}} />

      <div className="showcase-wrapper">
        {/* 左欄：卡片卷軸（永不重複疊字、高度流式 auto） */}
        <div className="scroll-card-frame">
          <div className="scroll-arch-header">
            <span className="gold-badge">✦ 你的命定占卜結果 ✦</span>
          </div>

          <div className="scroll-parchment-content">
            <h2 className="scroll-main-title">{result.title}</h2>
            {result.subtitle && <p className="scroll-subtitle">{result.subtitle}</p>}

            {/* 插畫（附防破圖 Fallback） */}
            {imageSrc && (
              <div className="illustration-vignette">
                <img
                  src={imageSrc}
                  alt={result.title}
                  className="vignette-img"
                  onError={() => {
                    // 如果圖片加載失敗，使用專案中預設的插畫或備用圖片
                    setImageSrc("/images/gift-fallback.png");
                  }}
                />
              </div>
            )}

            {/* 關鍵字標籤 */}
            {result.keywords?.length > 0 && (
              <div className="tag-cloud">
                {result.keywords.slice(0, 4).map((kw) => (
                  <span key={kw} className="tag-capsule">
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="scroll-roll-bottom">
            <span className="book-title-tag">《{quiz.title}》</span>
          </div>
        </div>

        {/* 右欄：深度解析區與按鈕面板 */}
        <div className="insight-cards-wrapper">
          <div className="card-block">
            <div className="card-block-header">✦ 靈魂內在特質</div>
            <p className="card-block-body">{result.innerEssence}</p>
          </div>

          <div className="card-block">
            <div className="card-block-header">✦ 朋友眼中的你</div>
            <p className="card-block-body">{result.throughOthersEyes}</p>
          </div>

          <div className="card-block">
            <div className="card-block-header">✦ 魔法處方箋</div>
            <p className="card-block-body">{result.prescription}</p>
          </div>

          {/* 共鳴與火花 */}
          <div className="connection-box">
            <div className="connection-item" style={{ marginBottom: 4 }}>
              {soulmateLine}
            </div>
            <div className="connection-item">
              {clashLine}
            </div>
          </div>

          {/* 功能操作組 */}
          <div className="action-button-group">
            <button
              type="button"
              className="btn-universal btn-universal-gold"
              disabled={rendering}
              onClick={handleDownloadPng}
            >
              <span>⬇</span> {rendering ? "繪製圖卡中..." : "下載典藏結果圖卡 (PNG)"}
            </button>

            {/* 隱藏畫布：僅用於 PNG 產出 */}
            <canvas ref={canvasRef} style={{ display: "none" }} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}
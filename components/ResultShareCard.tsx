"use client";

import React, { useCallback, useEffect, useState } from "react";
import { QuizDoc, QuizResultItem } from "@/types/quiz";
import { quizAnalytics } from "@/lib/analytics";

export const STARRY_RESULT_BG_URL =
  "https://res.cloudinary.com/vzwvoik9/image/upload/v1797055786/%E9%9D%88%E9%AD%82%E5%8D%A0%E5%8D%9C%E5%AE%A4%E6%98%9F%E5%A4%9C%E7%A7%98%E5%A2%83.png";

const CARD_W = 1080;
const CARD_H = 1440;

const DEFAULT_SOULMATE_NOTES: Record<string, string> = {
  // 午夜聖誕秘境
  裝著星光的音樂盒: "不必多說什麼，光是在同一個安靜房間就很有默契",
  永不熄滅的壁爐火種: "一個負責點亮微光、一個負責穩穩走遠，越聊越安心",
  通往未知秘境的金鑰匙: "總能一起推開新風景，把平凡日子變成小小冒險",
  冬夜不凋的秘境花冠: "懂得替彼此留住細膩時刻，連沉默都帶著溫度",
  封印月光的琉璃沙漏: "一個擅長捕捉夜色、一個說走就走，剛好互補成電影情節",
  會自動改道的黃銅羅盤: "你負責臨時起意，他負責把每個瞬間收藏成詩",
  寫滿悄悄話的熱可可馬克杯: "不用猜對方在想什麼，連空白都能安靜陪著彼此",
  沒有署名的午夜空白卷軸: "再自由的靈魂，回到他身邊總有一杯剛好的熱可可",
  // 靈魂煉金術
  冰霜雪松與暖琥珀凝露: "一個定錨方向、一個拆解邏輯，默契精準到不需多言",
  無色氣泡水與銀杏葉萃取: "看穿彼此的冷幽默與底線，在安靜中就能完成一場頭腦風暴",
  氣泡香檳與靜謐月光水: "你負責接住他的敏感，他負責替你的熱情留一盞溫柔夜燈",
  白桃蜜露與黑曜石結界液: "不需刻意討好就能卸下防備，兩股溫柔剛好融成最安心的配方",
  跳跳糖與星塵薄荷酊劑: "一個負責天馬行空、一個負責預判收尾，聯手能調出最驚豔的奇蹟",
  冷萃伯爵茶與乾燥玫瑰露: "清醒與浪漫完美交融，只有你們讀得懂彼此沒說出口的暗號",
  會隨光線變色的彩虹萬用靈藥: "一個活在當下、一個守護細節，彼此的存在讓世界既安穩又鮮活",
  焦糖海鹽與洋甘菊安神劑: "替奔波的靈魂留一處溫暖港灣，再多變的色彩回到他身邊都能安心沉澱",
};

const DEFAULT_CLASH_NOTES: Record<string, string> = {
  // 午夜聖誕秘境
  裝著星光的音樂盒: "節奏一快就容易各自安靜，需要多一點溫柔翻譯",
  永不熄滅的壁爐火種: "兩團火靠得太近時既炙熱又考驗默契，一碰就亮",
  通往未知秘境的金鑰匙: "一個想定下來、一個想往外走，像風與燈火的拉扯",
  冬夜不凋的秘境花冠: "看事情的角度很不一樣，卻常常擦出意想不到的火花",
  封印月光的琉璃沙漏: "一個習慣慢慢反芻情緒，一個只想立刻塞熱飲給你",
  會自動改道的黃銅羅盤: "指針轉得飛快遇上不按牌理出牌，越鬥嘴越有趣",
  寫滿悄悄話的熱可可馬克杯: "太直接的關心碰上愛躲起來消化的靈魂，需要抓點距離",
  沒有署名的午夜空白卷軸: "一個早就訂好車票，一個還在想今晚要不要改寫劇本",
  // 靈魂煉金術
  冰霜雪松與暖琥珀凝露: "理性規則遇上純粹直覺結界，碰撞時既緊張又忍不住互相吸引",
  白桃蜜露與黑曜石結界液: "講求效率的火候遇上慢熱防備，需要多一點耐心等藥液融合",
  氣泡香檳與靜謐月光水: "熱鬧氛圍與冷靜旁觀的拉扯，一句吐槽就能讓全場氣氛瞬間翻轉",
  無色氣泡水與銀杏葉萃取: "情緒共鳴碰上絕對理性拆解，越辯論越能看見彼此的盲點",
  跳跳糖與星塵薄荷酊劑: "最愛打破常規遇上最守細節秩序，像跳跳糖掉進熱牛奶般劈啪作響",
  焦糖海鹽與洋甘菊安神劑: "一個想立刻翻篇冒險、一個還在反芻細節，節奏差卻意外互補",
  冷萃伯爵茶與乾燥玫瑰露: "深沉的長遠預判遇上隨興的當下玩家，誰也猜不透對方的下一步",
  會隨光線變色的彩虹萬用靈藥: "多變的色彩撞上高冷的預言，靠近時總會激起意想不到的化學反應",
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
    const trimmed = url?.trim();
    if (!trimmed) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      const fallbackImg = new Image();
      fallbackImg.onload = () => resolve(fallbackImg);
      fallbackImg.onerror = () => resolve(null);
      fallbackImg.src = trimmed;
    };
    img.src = trimmed;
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
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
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
  ctx.clearRect(0, 0, CARD_W, CARD_H);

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
  ctx.textBaseline = "alphabetic";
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
      drawRoundedRect(ctx, tx, cursorY, tag.w, pillH, pillH / 2);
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
  const [giftImgFailed, setGiftImgFailed] = useState(false);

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
    setGiftImgFailed(false);
    rebuildCanvas();
  }, [rebuildCanvas, result.resultImage]);

  const handleDownloadPng = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await renderResultCardToCanvas(canvas, quiz, result);
    try {
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${quiz.slug}-${result.key || "result"}.png`;
        a.click();
        quizAnalytics.shareResult(quiz.slug, result.key, "download");
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }, "image/png");
    } catch {
      alert("因外部圖片來源權限限制，請直接長按或截圖保存圖卡。");
    }
  };

  const trimmedGiftUrl = result.resultImage?.trim() || "";
  const soulmateLine = getSoulmateLine(result);
  const clashLine = getClashLine(result);
  const hasValidGiftImg = Boolean(trimmedGiftUrl) && !giftImgFailed;

  return (
    <div className="divination-showcase-container">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .divination-showcase-container {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          font-family: 'Noto Serif TC', serif;
          color: #2b2015;
          box-sizing: border-box;
          padding: clamp(10px, 2.5vw, 18px);
        }

        .showcase-wrapper {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 20px;
          align-items: start;
          width: 100%;
        }

        @media (min-width: 860px) {
          .showcase-wrapper {
            grid-template-columns: minmax(360px, 440px) minmax(0, 1fr);
            gap: 28px;
          }
        }

        .scroll-card-frame {
          background: linear-gradient(180deg, #0b132b 0%, #162244 50%, #0b132b 100%);
          border-radius: 20px;
          padding: clamp(12px, 3vw, 18px);
          box-shadow: 0 22px 50px rgba(4, 8, 20, 0.48);
          border: 1.5px solid rgba(212, 175, 95, 0.68);
          width: 100%;
          max-width: 440px;
          margin: 0 auto;
          box-sizing: border-box;
        }

        .scroll-inner-border {
          border: 1px solid rgba(226, 194, 117, 0.45);
          border-radius: 14px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .scroll-arch-header {
          padding: clamp(16px, 4vw, 22px) 16px 14px;
          text-align: center;
          background: radial-gradient(
            circle at 50% 0%,
            rgba(226, 194, 117, 0.22) 0%,
            rgba(11, 19, 43, 0) 72%
          );
        }

        .chamber-eyebrow {
          font-size: clamp(15px, 3.8vw, 18px);
          font-weight: 800;
          color: #f3dc9b;
          letter-spacing: 0.14em;
          margin-bottom: 6px;
        }

        .gold-badge {
          display: inline-block;
          font-size: clamp(11px, 2.8vw, 12.5px);
          font-weight: 700;
          color: #d9b86c;
          letter-spacing: 0.16em;
        }

        .scroll-parchment-content {
          background: linear-gradient(180deg, #fffcf4 0%, #f5e9ce 100%);
          padding: clamp(20px, 5vw, 28px) clamp(16px, 4.5vw, 24px);
          box-sizing: border-box;
          text-align: center;
          border-top: 1px solid rgba(182, 137, 60, 0.55);
          border-bottom: 1px solid rgba(182, 137, 60, 0.55);
        }

        .scroll-main-title {
          margin: 0 0 10px;
          font-size: clamp(20px, 5.2vw, 26px);
          font-weight: 900;
          line-height: 1.35;
          color: #7d1d20;
          letter-spacing: 0.02em;
          overflow-wrap: anywhere;
        }

        .scroll-subtitle {
          margin: 0 auto 16px;
          max-width: 340px;
          font-size: clamp(12.5px, 3.2vw, 14px);
          font-weight: 600;
          color: #5b4a36;
          line-height: 1.55;
        }

        .illustration-vignette {
          width: 100%;
          max-width: 240px;
          margin: 0 auto 16px;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .vignette-img {
          max-width: 100%;
          max-height: 180px;
          width: auto;
          height: auto;
          object-fit: contain;
          display: block;
          filter: drop-shadow(0 8px 18px rgba(58, 36, 12, 0.25));
        }

        .vignette-fallback-note {
          margin: 0 auto 14px;
          max-width: 260px;
          padding: 8px 10px;
          border-radius: 10px;
          border: 1px dashed rgba(142, 41, 44, 0.45);
          background: rgba(142, 41, 44, 0.06);
          color: #7d1d20;
          font-size: 11px;
          line-height: 1.45;
          word-break: break-all;
        }

        .tag-cloud {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 6px;
          margin-top: 8px;
        }

        .tag-capsule {
          font-size: clamp(11px, 2.8vw, 12px);
          font-weight: 700;
          color: #5d431d;
          padding: 3px 11px;
          border-radius: 999px;
          background: rgba(255, 250, 238, 0.92);
          border: 1px solid rgba(182, 137, 60, 0.45);
          white-space: nowrap;
        }

        .scroll-roll-bottom {
          padding: 12px 16px;
          text-align: center;
          background: #0e1836;
        }

        .book-title-tag {
          font-size: clamp(11.5px, 2.8vw, 12.5px);
          color: #d9b86c;
          font-weight: 700;
          letter-spacing: 0.08em;
        }

        .insight-cards-wrapper {
          display: flex;
          flex-direction: column;
          gap: 14px;
          width: 100%;
          min-width: 0;
        }

        .card-block {
          background: rgba(255, 250, 238, 0.9);
          border: 1px solid rgba(182, 137, 60, 0.4);
          border-radius: 14px;
          padding: clamp(14px, 3.5vw, 18px) clamp(16px, 4vw, 20px);
          box-shadow: 0 5px 16px rgba(58, 36, 12, 0.05);
        }

        .card-block-header {
          font-size: clamp(14.5px, 3.6vw, 15.5px);
          font-weight: 900;
          color: #4b3822;
          margin-bottom: 6px;
          letter-spacing: 0.04em;
        }

        .card-block-body {
          font-size: clamp(13.5px, 3.4vw, 14.5px);
          line-height: 1.7;
          color: #2b2015;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .connection-box {
          background: rgba(255, 250, 238, 0.92);
          border: 1px solid rgba(182, 137, 60, 0.36);
          border-radius: 14px;
          padding: clamp(12px, 3.2vw, 16px) clamp(14px, 3.8vw, 18px);
          box-sizing: border-box;
          font-size: clamp(13px, 3.2vw, 13.5px);
          line-height: 1.68;
          color: #4a361f;
        }

        .connection-item {
          font-weight: 700;
          color: #3a2815;
          overflow-wrap: anywhere;
        }

        .action-button-group {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 4px;
          width: 100%;
        }

        .btn-universal {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 14px 20px;
          font-size: clamp(14px, 3.6vw, 15px);
          font-weight: 800;
          letter-spacing: 0.06em;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease;
          border: none;
          box-sizing: border-box;
        }

        .btn-universal:disabled {
          opacity: 0.65;
          cursor: wait;
        }

        .btn-universal-gold {
          background: linear-gradient(180deg, #fffcf5 0%, #f6ecd5 100%);
          border: 1.5px solid #b6893c;
          color: #4b3822;
          box-shadow: 0 4px 12px rgba(182, 137, 60, 0.14);
        }

        .btn-universal-gold:hover:not(:disabled) {
          background: linear-gradient(180deg, #fffbf2 0%, #ecdcb4 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(182, 137, 60, 0.22);
        }
      `,
        }}
      />

      <div className="showcase-wrapper">
        <div className="scroll-card-frame">
          <div className="scroll-inner-border">
            <div className="scroll-arch-header">
              <div className="chamber-eyebrow">✦ 靈魂占卜室 ✦</div>
              <span className="gold-badge">✦ 你的命定占卜結果 ✦</span>
            </div>

            <div className="scroll-parchment-content">
              <h2 className="scroll-main-title">{result.title}</h2>
              {result.subtitle && (
                <p className="scroll-subtitle">{result.subtitle}</p>
              )}

              {hasValidGiftImg ? (
                <div className="illustration-vignette">
                  <img
                    src={trimmedGiftUrl}
                    alt={result.title}
                    className="vignette-img"
                    onError={() => setGiftImgFailed(true)}
                  />
                </div>
              ) : (
                process.env.NODE_ENV !== "production" && (
                  <div className="vignette-fallback-note">
                    {trimmedGiftUrl
                      ? `插畫載入失敗：${trimmedGiftUrl}`
                      : `尚未設定 ${result.key} 的 resultImage`}
                  </div>
                )
              )}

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
        </div>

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

          <div className="connection-box">
            <div className="connection-item" style={{ marginBottom: 6 }}>
              {soulmateLine}
            </div>
            <div className="connection-item">{clashLine}</div>
          </div>

          <div className="action-button-group">
            <button
              type="button"
              className="btn-universal btn-universal-gold"
              disabled={rendering}
              onClick={handleDownloadPng}
            >
              <span>⬇</span>{" "}
              {rendering ? "繪製圖卡中..." : "下載典藏結果圖卡 (PNG)"}
            </button>

            <canvas
              ref={canvasRef}
              style={{ display: "none" }}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

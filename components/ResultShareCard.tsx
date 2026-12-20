"use client";

import React, { useCallback, useEffect, useState } from "react";
import { QuizDoc, QuizResultItem } from "@/types/quiz";
import { quizAnalytics } from "@/lib/analytics";

export const STARRY_RESULT_BG_URL =
  "https://res.cloudinary.com/vzwvoik9/image/upload/v1797055786/%E9%9D%88%E9%AD%82%E5%8D%A0%E5%8D%9C%E5%AE%A4%E6%98%9F%E5%A4%9C%E7%A7%98%E5%A2%83.png";

// 若日後有將圓形頭貼上傳至 Cloudinary，可填入此網址；留空則由高解析 Canvas/SVG 零失真繪製同款深藍流金星夜徽章
export const BRAND_AVATAR_URL = "";

const BRAND_SITE_TEXT = "靈魂占卜室  ｜  findyoursoultw.com";
const BRAND_SOCIAL_TEXT = "IG / Threads ✦ @findyoursoultw";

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
  // 靈魂能量充電站
  螢火蟲夜花樹屋: "不用刻意找話題，安靜各自待著也不會覺得尷尬",
  午夜暖燈喫茶屋: "一個懂得留一盞燈、一個願意吹吹晚風，節奏剛剛好",
  星海懸崖觀星台: "一個把生活調成慢動作、一個替你留住微光，互相治癒",
  苔蘚秘境玻璃屋: "同樣珍惜不被打擾的靜謐結界，眼神交會就懂彼此",
  浮在雲海上的玻璃溫室: "無論身在何處都能替彼此定錨，自由又安心的靈魂座標",
  藏在時間之外的無名燈塔: "懂得在雲端築起專屬小宇宙，一起把日子過成詩",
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
  // 靈魂能量充電站
  螢火蟲夜花樹屋: "一個想關機躲進樹屋、一個想衝去吹風看星，步調大不同",
  午夜暖燈喫茶屋: "一個渴望微光陪伴、一個只想按成慢動作，需要多點默契",
  星海懸崖觀星台: "想看遼闊夜空遇上只想窩在玻璃屋聽雨，一動一靜的拉扯",
  苔蘚秘境玻璃屋: "慢半拍的五感派遇上隨性小酌的旅人，偶爾會對不上拍子",
};

interface OpaqueBounds {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

const opaqueBoundsCache = new Map<string, OpaqueBounds>();

/**
 * 自動掃描去背 PNG 的非透明像素邊界，裁掉四周多餘空白留白，
 * 讓主插畫與圓形徽章裡的小圖能真正放大填滿視覺框。
 */
function getOpaqueBounds(img: HTMLImageElement): OpaqueBounds {
  const full: OpaqueBounds = { sx: 0, sy: 0, sw: img.width, sh: img.height };
  if (!img.width || !img.height) return full;

  const cacheKey = `${img.src}|${img.width}x${img.height}`;
  const cached = opaqueBoundsCache.get(cacheKey);
  if (cached) return cached;

  try {
    const sampleMax = 256;
    const scale = Math.min(1, sampleMax / Math.max(img.width, img.height));
    const cw = Math.max(1, Math.round(img.width * scale));
    const ch = Math.max(1, Math.round(img.height * scale));

    const off = document.createElement("canvas");
    off.width = cw;
    off.height = ch;
    const octx = off.getContext("2d");
    if (!octx) return full;

    octx.drawImage(img, 0, 0, cw, ch);
    const { data } = octx.getImageData(0, 0, cw, ch);

    let minX = cw;
    let minY = ch;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const alpha = data[(y * cw + x) * 4 + 3];
        if (alpha > 14) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      opaqueBoundsCache.set(cacheKey, full);
      return full;
    }

    const padX = Math.max(2, Math.round((maxX - minX) * 0.03));
    const padY = Math.max(2, Math.round((maxY - minY) * 0.03));
    const cMinX = Math.max(0, minX - padX);
    const cMinY = Math.max(0, minY - padY);
    const cMaxX = Math.min(cw - 1, maxX + padX);
    const cMaxY = Math.min(ch - 1, maxY + padY);

    const sx = Math.max(0, Math.floor(cMinX / scale));
    const sy = Math.max(0, Math.floor(cMinY / scale));
    const sw = Math.min(img.width - sx, Math.ceil((cMaxX - cMinX + 1) / scale));
    const sh = Math.min(img.height - sy, Math.ceil((cMaxY - cMinY + 1) / scale));

    const bounds: OpaqueBounds =
      sw > 0 && sh > 0 ? { sx, sy, sw, sh } : full;
    opaqueBoundsCache.set(cacheKey, bounds);
    return bounds;
  } catch {
    return full;
  }
}

function findResultImageByTitle(quiz: QuizDoc, targetTitle: string): string {
  const normalized = targetTitle?.trim();
  if (!normalized || !quiz?.results) return "";
  const matched = Object.values(quiz.results).find(
    (item) => item.title?.trim() === normalized
  );
  return matched?.resultImage?.trim() || "";
}

function getSoulmateData(quiz: QuizDoc, result: QuizResultItem) {
  const note =
    result.soulmateNote?.trim() ||
    DEFAULT_SOULMATE_NOTES[result.soulmateTitle] ||
    "頻率相近的靈魂，光靠眼神就能讀懂彼此的微光";
  return {
    title: result.soulmateTitle,
    note,
    imageUrl: findResultImageByTitle(quiz, result.soulmateTitle),
  };
}

function getClashData(quiz: QuizDoc, result: QuizResultItem) {
  const note =
    result.clashNote?.trim() ||
    DEFAULT_CLASH_NOTES[result.clashTitle] ||
    "截然不同的氣場，靠近時總會激起意想不到的波瀾";
  return {
    title: result.clashTitle,
    note,
    imageUrl: findResultImageByTitle(quiz, result.clashTitle),
  };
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

/**
 * 繪製圓形燙金「封印徽章（Medallion）」框住配對結果物件插畫（自動去透明留白放大）
 */
function drawPairObjectMedallion(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  img: HTMLImageElement,
  ringColor: string,
  glowColor: string
) {
  ctx.save();

  const bgGrad = ctx.createRadialGradient(
    cx,
    cy,
    radius * 0.12,
    cx,
    cy,
    radius
  );
  bgGrad.addColorStop(0, "rgba(255, 253, 245, 0.98)");
  bgGrad.addColorStop(0.7, glowColor);
  bgGrad.addColorStop(1, "rgba(235, 214, 168, 0.42)");

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius - 2.5, 0, Math.PI * 2);
  ctx.clip();

  const bounds = getOpaqueBounds(img);
  const innerBox = radius * 1.66;
  const scale = Math.min(innerBox / bounds.sw, innerBox / bounds.sh);
  const dw = bounds.sw * scale;
  const dh = bounds.sh * scale;

  ctx.shadowColor = "rgba(58, 36, 12, 0.24)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;
  ctx.drawImage(
    img,
    bounds.sx,
    bounds.sy,
    bounds.sw,
    bounds.sh,
    cx - dw / 2,
    cy - dh / 2,
    dw,
    dh
  );
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = ringColor;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
  ctx.lineWidth = 0.75;
  ctx.strokeStyle = "rgba(212, 175, 95, 0.55)";
  ctx.stroke();

  ctx.restore();
}

function drawBrandSilkEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  avatarImg: HTMLImageElement | null
) {
  ctx.save();

  ctx.shadowColor = "rgba(42, 26, 10, 0.25)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();

  ctx.shadowColor = "transparent";

  if (avatarImg) {
    ctx.drawImage(avatarImg, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    const bgGrad = ctx.createRadialGradient(
      cx - radius * 0.35,
      cy - radius * 0.35,
      radius * 0.1,
      cx,
      cy,
      radius * 1.15
    );
    bgGrad.addColorStop(0, "#1d3557");
    bgGrad.addColorStop(0.55, "#10213d");
    bgGrad.addColorStop(1, "#091326");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.fillStyle = "rgba(38, 69, 112, 0.38)";
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy + radius * 0.25);
    ctx.bezierCurveTo(
      cx - radius * 0.3,
      cy - radius * 0.45,
      cx + radius * 0.25,
      cy + radius * 0.35,
      cx + radius,
      cy - radius * 0.3
    );
    ctx.lineTo(cx + radius, cy + radius);
    ctx.lineTo(cx - radius, cy + radius);
    ctx.closePath();
    ctx.fill();

    const goldGrad = ctx.createLinearGradient(
      cx - radius,
      cy + radius * 0.4,
      cx + radius,
      cy - radius * 0.4
    );
    goldGrad.addColorStop(0, "#9e7736");
    goldGrad.addColorStop(0.45, "#f2d68a");
    goldGrad.addColorStop(0.75, "#d4af5f");
    goldGrad.addColorStop(1, "#8c6628");

    for (let i = 0; i < 9; i++) {
      const offset = (i - 4) * (radius * 0.048);
      ctx.beginPath();
      ctx.moveTo(cx - radius * 1.05, cy + radius * 0.32 + offset * 0.8);
      ctx.bezierCurveTo(
        cx - radius * 0.25,
        cy + radius * 0.48 - offset * 1.15,
        cx + radius * 0.22,
        cy - radius * 0.42 + offset * 1.15,
        cx + radius * 1.05,
        cy - radius * 0.26 - offset * 0.75
      );
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = i === 4 ? 1.8 : 0.72;
      ctx.globalAlpha = i === 4 ? 0.95 : 0.45 - Math.abs(i - 4) * 0.05;
      ctx.stroke();
    }

    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.9, cy - radius * 0.48);
    ctx.quadraticCurveTo(
      cx - radius * 0.15,
      cy - radius * 0.12,
      cx + radius * 0.45,
      cy - radius * 0.95
    );
    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const stars = [
      [-0.45, -0.52, 1.3],
      [0.32, -0.46, 1.6],
      [0.54, -0.22, 1.1],
      [-0.58, 0.12, 1.2],
      [0.42, 0.48, 1.4],
      [-0.18, 0.62, 1.0],
      [0.12, -0.68, 1.1],
    ];
    ctx.fillStyle = "#fae6ad";
    for (const [sx, sy, sr] of stars) {
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(cx + sx * radius, cy + sy * radius, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#b88a3e";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 3, 0, Math.PI * 2);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = "rgba(245, 219, 148, 0.65)";
  ctx.stroke();
  ctx.restore();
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

  const soulmate = getSoulmateData(quiz, result);
  const clash = getClashData(quiz, result);

  const [bgImg, avatarImg, giftImg, soulmateImg, clashImg] = await Promise.all([
    loadCorsImage(STARRY_RESULT_BG_URL),
    BRAND_AVATAR_URL ? loadCorsImage(BRAND_AVATAR_URL) : Promise.resolve(null),
    result.resultImage ? loadCorsImage(result.resultImage) : Promise.resolve(null),
    soulmate.imageUrl ? loadCorsImage(soulmate.imageUrl) : Promise.resolve(null),
    clash.imageUrl ? loadCorsImage(clash.imageUrl) : Promise.resolve(null),
  ]);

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

  // 1. 頂部引言與主標題
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#8c6223";
  ctx.font = "700 24px 'Noto Serif TC', serif";
  ctx.fillText("✦  你的命定占卜結果  ✦", centerX, 338);

  ctx.fillStyle = "#7d1d20";
  ctx.font = "900 42px 'Noto Serif TC', serif";
  const titleLines = wrapLines(ctx, result.title, innerWidth - 16);
  let cursorY = 392;
  for (const line of titleLines.slice(0, 2)) {
    ctx.fillText(line, centerX, cursorY);
    cursorY += 48;
  }

  if (result.subtitle) {
    ctx.fillStyle = "#5b4a36";
    ctx.font = "600 21px 'Noto Serif TC', serif";
    const subLines = wrapLines(ctx, result.subtitle, innerWidth - 28);
    for (const line of subLines.slice(0, 2)) {
      ctx.fillText(line, centerX, cursorY);
      cursorY += 27;
    }
    cursorY += 2;
  }

  // 2. 中央主插畫（自動裁除圖片四周透明留白，確保主體比例飽滿突出）
  if (giftImg) {
    const bounds = getOpaqueBounds(giftImg);
    const maxW = 430;
    const maxH = 235;
    const scale = Math.min(maxW / bounds.sw, maxH / bounds.sh);
    const dw = bounds.sw * scale;
    const dh = bounds.sh * scale;
    const dx = centerX - dw / 2;
    const dy = cursorY;

    ctx.save();
    ctx.shadowColor = "rgba(58, 36, 12, 0.28)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(
      giftImg,
      bounds.sx,
      bounds.sy,
      bounds.sw,
      bounds.sh,
      dx,
      dy,
      dw,
      dh
    );
    ctx.restore();

    cursorY = dy + dh + 12;
  } else {
    cursorY += 8;
  }

  // 3. 關鍵字膠囊標籤
  if (result.keywords?.length) {
    ctx.font = "700 18.5px 'Noto Serif TC', serif";
    const padX = 14;
    const gap = 10;
    const pillH = 31;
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
      ctx.fillStyle = "rgba(255, 250, 238, 0.84)";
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
    cursorY += pillH + 12;
  }

  // 4. 固定底部「藏書票品牌區」與「上下堆疊全寬雙橫幅配對卡」
  const safeBottomY = 1262;
  const emblemR = 22;
  const emblemCy = safeBottomY - emblemR;
  const quizTitleY = emblemCy - 31;
  const footerLineY = quizTitleY - 20;

  const rowH = 80;
  const rowGap = 8;
  const totalPairH = rowH * 2 + rowGap;
  const pairTopY = footerLineY - 10 - totalPairH;

  // 5. 三大核心解析卡：多階自適應字級＋動態內距（字少舒展、字多完整不切字）
  const sections = [
    { label: "✦ 靈魂內在特質", body: result.innerEssence },
    { label: "✦ 朋友眼中的你", body: result.throughOthersEyes },
    { label: "✦ 魔法處方箋", body: result.prescription },
  ].filter((s) => Boolean(s.body?.trim()));

  const boxX = innerLeft + 8;
  const boxW = innerWidth - 16;
  const textMaxW = boxW - 36;
  const targetSectionsBottomY = pairTopY - 9;
  const availableSectionsH = Math.max(200, targetSectionsBottomY - cursorY);

  const presets = [
    {
      bodyFontSize: 18,
      lineHeight: 24,
      headerFontSize: 19.5,
      headerOffset: 25,
      bodyStartOffset: 49,
      baseBottomPad: 11,
      boxGap: 9,
    },
    {
      bodyFontSize: 16.5,
      lineHeight: 21.5,
      headerFontSize: 18.5,
      headerOffset: 23,
      bodyStartOffset: 44,
      baseBottomPad: 9,
      boxGap: 7,
    },
    {
      bodyFontSize: 15.2,
      lineHeight: 19.5,
      headerFontSize: 17.5,
      headerOffset: 21,
      bodyStartOffset: 40,
      baseBottomPad: 8,
      boxGap: 6,
    },
    {
      bodyFontSize: 14.2,
      lineHeight: 18,
      headerFontSize: 16.5,
      headerOffset: 20,
      bodyStartOffset: 37,
      baseBottomPad: 7,
      boxGap: 5,
    },
  ];

  let chosen = presets[presets.length - 1];
  let computedSections: { label: string; body?: string; lines: string[] }[] = [];

  for (const preset of presets) {
    ctx.font = `400 ${preset.bodyFontSize}px 'Noto Serif TC', serif`;
    const candidate = sections.map((sec) => ({
      ...sec,
      lines: wrapLines(ctx, sec.body || "", textMaxW),
    }));
    const totalH =
      candidate.reduce(
        (sum, s) =>
          sum +
          preset.bodyStartOffset +
          Math.max(0, s.lines.length - 1) * preset.lineHeight +
          preset.baseBottomPad,
        0
      ) +
      preset.boxGap * Math.max(0, candidate.length - 1);

    chosen = preset;
    computedSections = candidate;
    if (totalH <= availableSectionsH) {
      break;
    }
  }

  const minTotalH =
    computedSections.reduce(
      (sum, s) =>
        sum +
        chosen.bodyStartOffset +
        Math.max(0, s.lines.length - 1) * chosen.lineHeight +
        chosen.baseBottomPad,
      0
    ) +
    chosen.boxGap * Math.max(0, computedSections.length - 1);

  const extraSpace = Math.max(0, availableSectionsH - minTotalH);
  const extraPerBox =
    computedSections.length > 0 ? extraSpace / computedSections.length : 0;
  const extraPadEachSide = Math.min(8, extraPerBox * 0.35);
  const extraGap =
    computedSections.length > 1
      ? Math.max(0, extraSpace - extraPadEachSide * 2 * computedSections.length) /
        (computedSections.length - 1)
      : 0;

  for (const sec of computedSections) {
    const boxH =
      chosen.bodyStartOffset +
      extraPadEachSide +
      Math.max(0, sec.lines.length - 1) * chosen.lineHeight +
      chosen.baseBottomPad +
      extraPadEachSide;

    ctx.save();
    drawRoundedRect(ctx, boxX, cursorY, boxW, boxH, 12);
    ctx.fillStyle = "rgba(255, 250, 238, 0.78)";
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = "rgba(182, 137, 60, 0.42)";
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#4b3822";
    ctx.font = `800 ${chosen.headerFontSize}px 'Noto Serif TC', serif`;
    ctx.fillText(
      sec.label,
      boxX + 18,
      cursorY + chosen.headerOffset + extraPadEachSide * 0.6
    );

    ctx.fillStyle = "#2b2015";
    ctx.font = `400 ${chosen.bodyFontSize}px 'Noto Serif TC', serif`;
    let lineY = cursorY + chosen.bodyStartOffset + extraPadEachSide * 0.8;
    for (const l of sec.lines) {
      ctx.fillText(l, boxX + 18, lineY);
      lineY += chosen.lineHeight;
    }
    ctx.restore();

    cursorY += boxH + chosen.boxGap + extraGap;
  }
  // 6. 上下兩條全寬橫幅配對卡
  const pairRows = [
    {
      y: pairTopY,
      prefix: "✦ 最佳共鳴夥伴｜",
      title: soulmate.title,
      note: soulmate.note,
      img: soulmateImg,
      accent: "#7a4e16",
      ringColor: "#b88a3e",
      glowColor: "rgba(247, 231, 189, 0.82)",
    },
    {
      y: pairTopY + rowH + rowGap,
      prefix: "✦ 容易燃出火花｜",
      title: clash.title,
      note: clash.note,
      img: clashImg,
      accent: "#7d1d20",
      ringColor: "#a84448",
      glowColor: "rgba(247, 224, 218, 0.78)",
    },
  ];

  for (const row of pairRows) {
    ctx.save();
    drawRoundedRect(ctx, boxX, row.y, boxW, rowH, 12);
    ctx.fillStyle = "rgba(255, 250, 238, 0.84)";
    ctx.fill();
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = "rgba(182, 137, 60, 0.45)";
    ctx.stroke();

    const hasImg = Boolean(row.img);
    const medalR = 30;
    const padLeft = 16;
    const medalCx = boxX + padLeft + medalR;
    const medalCy = row.y + rowH / 2;

    if (hasImg && row.img) {
      drawPairObjectMedallion(
        ctx,
        medalCx,
        medalCy,
        medalR,
        row.img,
        row.ringColor,
        row.glowColor
      );
    }

    const textX = hasImg ? boxX + padLeft + medalR * 2 + 15 : boxX + 18;
    const textW = hasImg ? boxW - (padLeft + medalR * 2 + 15 + 16) : boxW - 36;

    ctx.textAlign = "left";
    ctx.fillStyle = "#8c6223";
    ctx.font = "700 17.5px 'Noto Serif TC', serif";
    const prefixW = ctx.measureText(row.prefix).width;
    ctx.fillText(row.prefix, textX, row.y + 32);

    ctx.fillStyle = row.accent;
    ctx.font = "900 19.5px 'Noto Serif TC', serif";
    const titleStr =
      wrapLines(ctx, row.title, Math.max(120, textW - prefixW))[0] || row.title;
    ctx.fillText(titleStr, textX + prefixW, row.y + 32);

    ctx.fillStyle = "#3f2e1a";
    ctx.font = "500 16.5px 'Noto Serif TC', serif";
    const noteLines = wrapLines(ctx, row.note, textW).slice(0, 2);
    let ny = row.y + 60;
    for (const nl of noteLines) {
      ctx.fillText(nl, textX, ny);
      ny += 21;
    }
    ctx.restore();
  }

  // 7. 繪製底部品牌藏書票落款區
  ctx.save();
  ctx.strokeStyle = "rgba(182, 137, 60, 0.48)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(boxX + 32, footerLineY);
  ctx.lineTo(centerX - 18, footerLineY);
  ctx.moveTo(centerX + 18, footerLineY);
  ctx.lineTo(boxX + boxW - 32, footerLineY);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#9c702b";
  ctx.font = "700 14px 'Noto Serif TC', serif";
  ctx.fillText("✦", centerX, footerLineY + 5);
  ctx.restore();

  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "#6d583c";
  ctx.font = "700 17px 'Noto Serif TC', serif";
  ctx.fillText(`《${quiz.title}》`, centerX, quizTitleY);
  ctx.restore();

  const gapEmblemText = 13;

  ctx.save();
  ctx.font = "800 17px 'Noto Serif TC', serif";
  const siteW = ctx.measureText(BRAND_SITE_TEXT).width;
  ctx.font = "700 15.5px 'Noto Serif TC', serif";
  const socialW = ctx.measureText(BRAND_SOCIAL_TEXT).width;
  const textBlockW = Math.max(siteW, socialW);

  const lockupTotalW = emblemR * 2 + gapEmblemText + textBlockW;
  const lockupStartX = centerX - lockupTotalW / 2;
  const emblemCx = lockupStartX + emblemR;
  const textStartX = lockupStartX + emblemR * 2 + gapEmblemText;

  drawBrandSilkEmblem(ctx, emblemCx, emblemCy, emblemR, avatarImg);

  ctx.textAlign = "left";
  ctx.fillStyle = "#4b3822";
  ctx.font = "800 17px 'Noto Serif TC', serif";
  ctx.fillText(BRAND_SITE_TEXT, textStartX, emblemCy - 4);

  ctx.fillStyle = "#8c6223";
  ctx.font = "700 15.5px 'Noto Serif TC', serif";
  ctx.fillText(BRAND_SOCIAL_TEXT, textStartX, emblemCy + 18);
  ctx.restore();
}

/**
 * 網頁端自動裁除透明留白的插畫元件：確保任何去背圖四周有多餘空白時依然飽滿放大
 */
function TrimmedArtworkImg({
  src,
  alt,
  className,
  onError,
}: {
  src: string;
  alt: string;
  className?: string;
  onError?: () => void;
}) {
  const [trimmedSrc, setTrimmedSrc] = useState<string>(src);

  useEffect(() => {
    let cancelled = false;
    setTrimmedSrc(src);

    loadCorsImage(src).then((img) => {
      if (cancelled || !img) return;
      const bounds = getOpaqueBounds(img);
      const isPadded =
        bounds.sw < img.width * 0.9 || bounds.sh < img.height * 0.9;
      if (!isPadded) return;

      try {
        const out = document.createElement("canvas");
        out.width = bounds.sw;
        out.height = bounds.sh;
        const octx = out.getContext("2d");
        if (!octx) return;
        octx.drawImage(
          img,
          bounds.sx,
          bounds.sy,
          bounds.sw,
          bounds.sh,
          0,
          0,
          bounds.sw,
          bounds.sh
        );
        const dataUrl = out.toDataURL("image/png");
        if (!cancelled && dataUrl) {
          setTrimmedSrc(dataUrl);
        }
      } catch {
        // 若跨域受限則維持原圖網址
      }
    });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return (
    <img src={trimmedSrc} alt={alt} className={className} onError={onError} />
  );
}

function BrandSilkEmblemSvg({ size = 34 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ flexShrink: 0, display: "block" }}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="soulSilkBg" cx="32%" cy="28%" r="75%">
          <stop offset="0%" stopColor="#1d3557" />
          <stop offset="55%" stopColor="#10213d" />
          <stop offset="100%" stopColor="#091326" />
        </radialGradient>
        <linearGradient id="soulGoldWave" x1="0%" y1="75%" x2="100%" y2="25%">
          <stop offset="0%" stopColor="#9e7736" />
          <stop offset="48%" stopColor="#f2d68a" />
          <stop offset="80%" stopColor="#d4af5f" />
          <stop offset="100%" stopColor="#8c6628" />
        </linearGradient>
        <clipPath id="soulEmblemClip">
          <circle cx="32" cy="32" r="30" />
        </clipPath>
      </defs>

      <g clipPath="url(#soulEmblemClip)">
        <circle cx="32" cy="32" r="30" fill="url(#soulSilkBg)" />
        <path
          d="M-2 42 C 18 20, 40 44, 66 22 L 66 66 L -2 66 Z"
          fill="rgba(38, 69, 112, 0.38)"
        />
        <path
          d="M-2 43 C 22 50, 38 16, 66 23"
          stroke="url(#soulGoldWave)"
          strokeWidth="1.6"
        />
        <path
          d="M-2 46 C 24 53, 39 19, 66 26"
          stroke="url(#soulGoldWave)"
          strokeWidth="0.7"
          strokeOpacity="0.55"
        />
        <path
          d="M-2 40 C 20 47, 37 13, 66 20"
          stroke="url(#soulGoldWave)"
          strokeWidth="0.7"
          strokeOpacity="0.55"
        />
        <path
          d="M4 16 Q 28 28, 46 2"
          stroke="url(#soulGoldWave)"
          strokeWidth="1.1"
          strokeOpacity="0.75"
        />
        <circle cx="43" cy="17" r="1.2" fill="#fae6ad" />
        <circle cx="18" cy="15" r="1" fill="#fae6ad" />
        <circle cx="47" cy="46" r="1.1" fill="#fae6ad" />
      </g>

      <circle
        cx="32"
        cy="32"
        r="30.5"
        stroke="#d4af5f"
        strokeWidth="1.6"
      />
    </svg>
  );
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
  const [soulmateImgFailed, setSoulmateImgFailed] = useState(false);
  const [clashImgFailed, setClashImgFailed] = useState(false);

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
    setSoulmateImgFailed(false);
    setClashImgFailed(false);
    rebuildCanvas();
  }, [rebuildCanvas, result.resultImage, result.soulmateTitle, result.clashTitle]);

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
  const soulmate = getSoulmateData(quiz, result);
  const clash = getClashData(quiz, result);
  const hasValidGiftImg = Boolean(trimmedGiftUrl) && !giftImgFailed;
  const hasSoulmateImg = Boolean(soulmate.imageUrl) && !soulmateImgFailed;
  const hasClashImg = Boolean(clash.imageUrl) && !clashImgFailed;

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
          max-width: 280px;
          margin: 0 auto 18px;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .vignette-img {
          max-width: 100%;
          max-height: 210px;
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
          padding: 13px 16px 14px;
          text-align: center;
          background: linear-gradient(180deg, #0e1836 0%, #091128 100%);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 9px;
        }

        .book-title-tag {
          font-size: clamp(11.5px, 2.8vw, 12.5px);
          color: #d9b86c;
          font-weight: 700;
          letter-spacing: 0.08em;
        }

        .exlibris-divider {
          width: 72%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: rgba(217, 184, 108, 0.65);
          font-size: 10px;
        }

        .exlibris-divider::before,
        .exlibris-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(217, 184, 108, 0.55),
            transparent
          );
        }

        .exlibris-lockup {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          text-align: left;
        }

        .exlibris-text-group {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .exlibris-site {
          font-size: 12px;
          font-weight: 800;
          color: #f3dc9b;
          letter-spacing: 0.06em;
        }

        .exlibris-social {
          font-size: 11px;
          font-weight: 600;
          color: #cbb07a;
          letter-spacing: 0.05em;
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

        .connection-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 12px;
        }

        .connection-card {
          background: rgba(255, 250, 238, 0.92);
          border: 1px solid rgba(182, 137, 60, 0.4);
          border-radius: 14px;
          padding: 14px 18px;
          box-sizing: border-box;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: 0 4px 14px rgba(58, 36, 12, 0.04);
        }

        .pair-medallion {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 7px;
          box-sizing: border-box;
          position: relative;
        }

        .pair-medallion-gold {
          background: radial-gradient(circle, rgba(255, 253, 245, 0.98) 15%, rgba(247, 231, 189, 0.85) 75%, rgba(226, 198, 136, 0.5) 100%);
          border: 1.5px solid #b88a3e;
          box-shadow: inset 0 0 0 2px rgba(212, 175, 95, 0.35), 0 3px 10px rgba(74, 54, 31, 0.12);
        }

        .pair-medallion-crimson {
          background: radial-gradient(circle, rgba(255, 253, 245, 0.98) 15%, rgba(247, 224, 218, 0.82) 75%, rgba(224, 175, 170, 0.48) 100%);
          border: 1.5px solid #a84448;
          box-shadow: inset 0 0 0 2px rgba(212, 175, 95, 0.35), 0 3px 10px rgba(74, 54, 31, 0.12);
        }

        .pair-medallion img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          filter: drop-shadow(0 2px 5px rgba(58, 36, 12, 0.22));
        }

        .connection-text-col {
          display: flex;
          flex-direction: column;
          gap: 5px;
          min-width: 0;
          flex: 1;
        }

        .connection-header-row {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 4px 8px;
        }

        .connection-label {
          font-size: 13px;
          font-weight: 800;
          color: #8c6223;
          letter-spacing: 0.04em;
        }

        .connection-title {
          font-size: 15.5px;
          font-weight: 900;
          line-height: 1.35;
        }

        .connection-note {
          font-size: 13.5px;
          line-height: 1.6;
          color: #3f2e1a;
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
                  <TrimmedArtworkImg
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
              <div className="exlibris-divider">✦</div>
              <div className="exlibris-lockup">
                <BrandSilkEmblemSvg size={34} />
                <div className="exlibris-text-group">
                  <span className="exlibris-site">{BRAND_SITE_TEXT}</span>
                  <span className="exlibris-social">{BRAND_SOCIAL_TEXT}</span>
                </div>
              </div>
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

          <div className="connection-grid">
            <div className="connection-card">
              {hasSoulmateImg && (
                <div className="pair-medallion pair-medallion-gold">
                  <TrimmedArtworkImg
                    src={soulmate.imageUrl}
                    alt={soulmate.title}
                    onError={() => setSoulmateImgFailed(true)}
                  />
                </div>
              )}
              <div className="connection-text-col">
                <div className="connection-header-row">
                  <span className="connection-label">✦ 最佳共鳴夥伴｜</span>
                  <span
                    className="connection-title"
                    style={{ color: "#7a4e16" }}
                  >
                    {soulmate.title}
                  </span>
                </div>
                <span className="connection-note">{soulmate.note}</span>
              </div>
            </div>

            <div className="connection-card">
              {hasClashImg && (
                <div className="pair-medallion pair-medallion-crimson">
                  <TrimmedArtworkImg
                    src={clash.imageUrl}
                    alt={clash.title}
                    onError={() => setClashImgFailed(true)}
                  />
                </div>
              )}
              <div className="connection-text-col">
                <div className="connection-header-row">
                  <span className="connection-label">✦ 容易燃出火花｜</span>
                  <span
                    className="connection-title"
                    style={{ color: "#7d1d20" }}
                  >
                    {clash.title}
                  </span>
                </div>
                <span className="connection-note">{clash.note}</span>
              </div>
            </div>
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
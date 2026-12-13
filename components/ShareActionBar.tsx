"use client";

import React, { useState } from "react";
import { QuizDoc, QuizResultItem } from "@/types/quiz";

interface ShareActionBarProps {
  quiz: QuizDoc;
  result: QuizResultItem;
  /** 可選：若結果頁有渲染出圖卡的 <canvas> 元素，傳入後會嘗試一併以圖片檔案分享 */
  resultCanvasRef?: React.RefObject<HTMLCanvasElement | null>;
  onTrackShare?: (channel: "native" | "copy") => void;
}

export default function ShareActionBar({
  quiz,
  result,
  resultCanvasRef,
  onTrackShare,
}: ShareActionBarProps) {
  const [sharing, setSharing] = useState(false);
  const [feedback, setFeedback] = useState<string>("");

  const buildSharePayload = () => {
    const shareUrl =
      typeof window !== "undefined" ? window.location.href : "";
    const keywordsText = result.keywords?.length
      ? result.keywords.map((k) => `#${k}`).join(" ")
      : "";
    const title = `${result.title}｜${quiz.title}`;
    const text = [
      `我在《${quiz.title}》占卜出「${result.title}」！`,
      result.subtitle ? `「${result.subtitle}」` : "",
      keywordsText,
    ]
      .filter(Boolean)
      .join("\n");

    return { title, text, url: shareUrl };
  };

  const getCanvasImageFile = async (): Promise<File | null> => {
    const canvas = resultCanvasRef?.current;
    if (!canvas) return null;

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        const file = new File([blob], `${quiz.slug}-result.png`, {
          type: "image/png",
        });
        resolve(file);
      }, "image/png");
    });
  };

  const copyFallback = async (text: string, url: string) => {
    const combined = url ? `${text}\n${url}` : text;
    try {
      await navigator.clipboard.writeText(combined);
      setFeedback("已複製占卜結果與連結，可貼到你想分享的平台！");
    } catch {
      setFeedback("無法自動複製，請手動複製網址列連結分享。");
    }
  };

  const handleShareClick = async () => {
    if (sharing) return;
    setSharing(true);
    setFeedback("");

    const { title, text, url } = buildSharePayload();

    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        const imageFile = await getCanvasImageFile();
        const canShareFiles =
          Boolean(imageFile) &&
          typeof navigator.canShare === "function" &&
          navigator.canShare({ files: [imageFile!] });

        if (canShareFiles && imageFile) {
          await navigator.share({
            title,
            text,
            url,
            files: [imageFile],
          });
        } else {
          await navigator.share({
            title,
            text,
            url,
          });
        }

        onTrackShare?.("native");
        setFeedback("已開啟系統分享選單！");
        return;
      }

      await copyFallback(text, url);
      onTrackShare?.("copy");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setFeedback("已取消分享。");
      } else {
        await copyFallback(text, url);
        onTrackShare?.("copy");
      }
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      style={{
        marginTop: 24,
        paddingTop: 18,
        borderTop: "1px solid rgba(182, 137, 60, 0.35)",
        textAlign: "center",
      }}
    >
      <button
        type="button"
        className="btn-wax"
        disabled={sharing}
        onClick={handleShareClick}
        style={{ padding: "12px 30px", fontSize: 15 }}
      >
        ✦ {sharing ? "準備分享中..." : "分享我的測驗結果"}
      </button>

      {feedback && (
        <div
          role="status"
          style={{
            marginTop: 10,
            fontSize: 13.5,
            color: "var(--ink-muted)",
            fontWeight: 600,
          }}
        >
          {feedback}
        </div>
      )}
    </div>
  );
}
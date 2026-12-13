"use client";

import React, { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, User } from "firebase/auth";
import { collection, doc, getDocs, setDoc, deleteDoc } from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { DEFAULT_QUIZZES } from "@/lib/quiz-engine";
import { QuizDoc } from "@/types/quiz";

const ADMIN_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase();

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [quizzes, setQuizzes] = useState<QuizDoc[]>(DEFAULT_QUIZZES);
  const [statusMsg, setStatusMsg] = useState("");
  const [uploadingSlug, setUploadingSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (u && (!ADMIN_EMAIL || u.email?.toLowerCase() === ADMIN_EMAIL)) {
        await refreshQuizzes();
      }
    });
    return () => unsub();
  }, []);

  async function refreshQuizzes() {
    try {
      const snap = await getDocs(collection(db, "quizzes"));
      if (!snap.empty) {
        const list = snap.docs.map((d) => d.data() as QuizDoc);
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setQuizzes(list);
      }
    } catch (err) {
      setStatusMsg("讀取測驗列表失敗：" + (err as Error).message);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (ADMIN_EMAIL && cred.user.email?.toLowerCase() !== ADMIN_EMAIL) {
        await signOut(auth);
        setErrorMsg("此帳號非指定站長信箱，無管理權限。");
      }
    } catch {
      setErrorMsg("登入失敗，請確認站長信箱與密碼是否正確。");
    }
  }

  async function handleSeedDefaults() {
    if (!isFirebaseConfigured) return;
    setStatusMsg("正在將預設示範卷軸寫入 Firestore...");
    try {
      for (const item of DEFAULT_QUIZZES) {
        await setDoc(doc(db, "quizzes", item.slug), item, { merge: true });
      }
      await refreshQuizzes();
      setStatusMsg("已同步預設卷軸至 Firestore");
    } catch (err) {
      setStatusMsg("寫入失敗：" + (err as Error).message);
    }
  }

  async function handleCoverUpload(slug: string, file?: File) {
    if (!file) return;
    setUploadingSlug(slug);
    setStatusMsg(`正在將「${slug}」的封面圖上傳至 Cloudinary...`);
    try {
      const imageUrl = await uploadImageToCloudinary(file, "soul-chamber/covers");
      if (isFirebaseConfigured) {
        await setDoc(doc(db, "quizzes", slug), { coverImage: imageUrl }, { merge: true });
      }
      setQuizzes((prev) =>
        prev.map((q) => (q.slug === slug ? { ...q, coverImage: imageUrl } : q))
      );
      setStatusMsg(`「${slug}」封面已更新！圖片網址：${imageUrl}`);
    } catch (err) {
      setStatusMsg("上傳失敗：" + (err as Error).message);
    } finally {
      setUploadingSlug(null);
    }
  }

  async function handleDeleteQuiz(slug: string) {
    if (!confirm(`確定刪除卷軸「${slug}」？`)) return;
    try {
      await deleteDoc(doc(db, "quizzes", slug));
      setQuizzes((prev) => prev.filter((q) => q.slug !== slug));
      setStatusMsg(`已刪除 ${slug}`);
    } catch (err) {
      setStatusMsg("刪除失敗：" + (err as Error).message);
    }
  }

  if (!authReady) {
    return <main className="parchment-panel">驗證站長身分中...</main>;
  }

  const isAuthorizedAdmin =
    Boolean(user) && (!ADMIN_EMAIL || user?.email?.toLowerCase() === ADMIN_EMAIL);

  if (!isAuthorizedAdmin) {
    return (
      <main className="parchment-panel" style={{ maxWidth: 440, margin: "40px auto" }}>
        <h2 style={{ marginTop: 0 }}>站長身分登入</h2>
        <form onSubmit={handleLogin} style={{ display: "grid", gap: 12 }}>
          <input
            type="email"
            required
            placeholder="站長信箱"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #b6893c" }}
          />
          <input
            type="password"
            required
            placeholder="密碼"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: "10px 12px", borderRadius: 8, border: "1px solid #b6893c" }}
          />
          {errorMsg && <div style={{ color: "#8e292c", fontSize: 14 }}>{errorMsg}</div>}
          <button type="submit" className="btn-wax">
            登入後台
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="parchment-panel">
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div>
          <h2 style={{ margin: "0 0 4px" }}>靈魂占卜室・站長後台</h2>
          <div style={{ fontSize: 13.5, color: "var(--ink-muted)" }}>
            已登入：{user?.email}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" className="btn-parchment" onClick={handleSeedDefaults}>
            初始化預設卷軸
          </button>
          <button type="button" className="btn-parchment" onClick={() => signOut(auth)}>
            登出
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: "10px 14px",
            marginBottom: 16,
            borderRadius: 8,
            background: "rgba(182, 137, 60, 0.16)",
            border: "1px solid rgba(182, 137, 60, 0.45)",
            fontSize: 13.5,
            wordBreak: "break-all",
          }}
        >
          {statusMsg}
        </div>
      )}

      <div style={{ display: "grid", gap: 14 }}>
        {quizzes.map((q) => {
          const isUploading = uploadingSlug === q.slug;
          return (
            <div
              key={q.slug}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 14,
                padding: 14,
                borderRadius: 10,
                background: "rgba(255, 253, 246, 0.65)",
                border: "1px solid rgba(182, 137, 60, 0.4)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14, flex: "1 1 320px" }}>
                <div
                  style={{
                    width: 84,
                    height: 60,
                    borderRadius: 8,
                    overflow: "hidden",
                    background: "#16223b",
                    border: "1px solid rgba(182, 137, 60, 0.5)",
                    flexShrink: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#e2c275",
                    fontSize: 11,
                  }}
                >
                  {q.coverImage ? (
                    <img
                      src={q.coverImage}
                      alt={q.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    "無封面"
                  )}
                </div>

                <div>
                  <strong style={{ display: "block", fontSize: 15.5 }}>{q.title}</strong>
                  <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 2 }}>
                    網址：/q/{q.slug} ・ 完成 {(q.stats?.completions || 0).toLocaleString()}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <label
                  className="btn-parchment"
                  style={{
                    cursor: isUploading ? "wait" : "pointer",
                    opacity: isUploading ? 0.65 : 1,
                  }}
                >
                  {isUploading ? "上傳中..." : "上傳封面圖"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploading}
                    style={{ display: "none" }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      handleCoverUpload(q.slug, file);
                    }}
                  />
                </label>

                <a
                  href={`/q/${q.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-parchment"
                >
                  開啟獨立頁
                </a>
                <button
                  type="button"
                  className="btn-parchment"
                  onClick={() => handleDeleteQuiz(q.slug)}
                >
                  刪除
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
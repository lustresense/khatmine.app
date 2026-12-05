import React, { useState, useRef } from "react";
import { createPortal } from "preact/compat";
import { Icon } from "../../shared/components/ui/Icon";
import type { AyahItem } from "@khatmine/domain";

const renderPortal = (children: React.ReactNode) => {
  if (typeof document !== "undefined" && document.body) {
    return createPortal(children, document.body);
  }
  return children;
};

export interface AyahActionSheetProps {
  ayah: AyahItem;
  surahName: string;
  isBookmarked: boolean;
  isEnglish: boolean;
  onClose: () => void;
  onToggleBookmark: () => void;
  onShowToast: (msg: string) => void;
}

export const AyahActionSheet: React.FC<AyahActionSheetProps> = ({
  ayah,
  surahName,
  isBookmarked,
  isEnglish,
  onClose,
  onToggleBookmark,
  onShowToast,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const chStr = String(ayah.chapter).padStart(3, "0");
  const vsStr = String(ayah.verse).padStart(3, "0");
  const audioUrl = `https://everyayah.com/data/Alafasy_128kbps/${chStr}${vsStr}.mp3`;

  const toggleAudio = () => {
    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
        audioRef.current.onended = () => setIsPlaying(false);
        audioRef.current.onerror = () => {
          setIsPlaying(false);
          onShowToast(isEnglish ? "Audio unavailable" : "Audio tidak tersedia");
        };
      }
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {
        setIsPlaying(false);
        onShowToast(isEnglish ? "Audio play blocked" : "Pemutaran audio terhalang");
      });
    }
  };

  const handleShare = async () => {
    const text = `QS. ${surahName} [${ayah.chapter}:${ayah.verse}]\n\n${ayah.textUthmani}\n\n"${ayah.translationId || ""}"\n\n(Dibagikan via Khatmine)`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `QS ${surahName} ${ayah.chapter}:${ayah.verse}`, text });
      } catch {
        // user cancelled
      }
    } else {
      navigator.clipboard?.writeText(text);
      onShowToast(isEnglish ? "Ayah text copied" : "Teks ayat disalin");
    }
  };

  return renderPortal(
    <div className="backdrop" onClick={() => { if (isPlaying) audioRef.current?.pause(); onClose(); }}>
      <div
        className="sheet ayah-action-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`Ayat ${ayah.chapter}:${ayah.verse}`}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "480px" }}
      >
        <div className="sheet-head">
          <div>
            <h2 style={{ fontSize: "17px", margin: 0 }}>
              QS. {surahName} : {ayah.verse}
            </h2>
            <small style={{ color: "var(--text-3)", fontSize: "11px" }}>
              {isEnglish ? "Ayah Actions & Tafsir" : "Aksi Ayat & Terjemahan"}
            </small>
          </div>
          <button
            className="icon-btn"
            type="button"
            onClick={() => { if (isPlaying) audioRef.current?.pause(); onClose(); }}
            aria-label={isEnglish ? "Close" : "Tutup"}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        {/* Teks Arab Ringkas */}
        <div
          style={{
            direction: "rtl",
            fontFamily: "serif",
            fontSize: "20px",
            lineHeight: "2.2",
            margin: "14px 0",
            padding: "12px",
            background: "var(--glass-2)",
            borderRadius: "12px",
            border: "1px solid var(--border)",
            color: "var(--text)",
          }}
        >
          {ayah.textUthmani}
        </div>

        {/* Arti / Terjemahan */}
        <div style={{ marginBottom: "16px", fontSize: "13px", lineHeight: "1.6", color: "var(--text)" }}>
          <b>{isEnglish ? "Translation:" : "Terjemahan:"}</b>
          <p style={{ margin: "4px 0 0 0" }}>{ayah.translationId || (isEnglish ? "Translation loaded online." : "Terjemahan standar Kemenag RI.")}</p>
          {ayah.transliteration && (
            <p style={{ fontStyle: "italic", fontSize: "12px", color: "var(--text-3)", margin: "6px 0 0" }}>
              {ayah.transliteration}
            </p>
          )}
        </div>

        {/* Action Buttons: Audio Murottal, 1-Tap Bookmark, Share */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", marginTop: "12px" }}>
          <button
            className="btn"
            type="button"
            onClick={toggleAudio}
            style={{
              padding: "10px 6px",
              fontSize: "12px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              borderRadius: "999px",
            }}
          >
            <Icon name={isPlaying ? "volume-x" : "volume-2"} size={18} />
            <span>{isPlaying ? (isEnglish ? "Stop" : "Berhenti") : (isEnglish ? "Audio" : "Murottal")}</span>
          </button>

          <button
            className="btn"
            type="button"
            onClick={() => {
              onToggleBookmark();
              onShowToast(isBookmarked ? (isEnglish ? "Bookmark removed" : "Penanda dihapus") : (isEnglish ? "Ayah bookmarked" : "Ayat ditandai"));
            }}
            style={{
              padding: "10px 6px",
              fontSize: "12px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              borderRadius: "999px",
              background: isBookmarked ? "var(--accent-soft)" : undefined,
              borderColor: isBookmarked ? "var(--accent)" : undefined,
            }}
          >
            <Icon name="book" size={18} />
            <span>{isBookmarked ? (isEnglish ? "Bookmarked" : "Ditandai") : (isEnglish ? "Bookmark" : "Tandai")}</span>
          </button>

          <button
            className="btn"
            type="button"
            onClick={handleShare}
            style={{
              padding: "10px 6px",
              fontSize: "12px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              borderRadius: "999px",
            }}
          >
            <Icon name="share-2" size={18} />
            <span>{isEnglish ? "Share" : "Bagikan"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import { fileToResizedBase64, runPool } from "@/lib/image";

const CONCURRENCY = 3;

function keyOf(file) {
  return `${file.name}_${file.size}_${file.lastModified}`;
}

export default function Home() {
  const [refMe, setRefMe] = useState(null);
  const [refFriend, setRefFriend] = useState(null);
  const [results, setResults] = useState([]); // { file, url, included }
  const [selected, setSelected] = useState(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [error, setError] = useState("");

  const canStart = refMe && refFriend && !isProcessing;

  const handleFolderChange = async (e) => {
    setError("");
    const files = Array.from(e.target.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    if (files.length === 0) {
      setError("폴더에서 이미지 파일을 찾지 못했습니다.");
      return;
    }
    setIsProcessing(true);
    setResults([]);
    setSelected(new Set());
    setProgress({ done: 0, total: files.length });

    try {
      const [meRef, friendRef] = await Promise.all([
        fileToResizedBase64(refMe),
        fileToResizedBase64(refFriend),
      ]);

      let done = 0;
      const computed = await runPool(files, CONCURRENCY, async (file) => {
        try {
          const target = await fileToResizedBase64(file);
          const { data, error: fnError } = await supabase.functions.invoke(
            "match-photo",
            {
              body: {
                refImages: [meRef, friendRef],
                targetImage: target,
              },
            }
          );
          done += 1;
          setProgress({ done, total: files.length });
          if (fnError) return { file, included: false, failed: true };
          return { file, included: !!data?.included, failed: false };
        } catch {
          done += 1;
          setProgress({ done, total: files.length });
          return { file, included: false, failed: true };
        }
      });

      const matched = computed
        .filter((r) => r.included)
        .map((r) => ({ ...r, url: URL.createObjectURL(r.file) }));
      setResults(matched);
      setSelected(new Set(matched.map((r) => keyOf(r.file))));
    } catch (err) {
      setError("분석 중 오류가 발생했습니다: " + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const toggleSelect = (file) => {
    const k = keyOf(file);
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const selectedFiles = results
    .filter((r) => selected.has(keyOf(r.file)))
    .map((r) => r.file);

  const handleShareOrDownload = useCallback(async () => {
    if (selectedFiles.length === 0) return;
    if (
      typeof navigator !== "undefined" &&
      navigator.canShare &&
      navigator.canShare({ files: selectedFiles })
    ) {
      try {
        await navigator.share({
          files: selectedFiles,
          title: "WithPic으로 모은 사진",
        });
        return;
      } catch {
        // 사용자가 취소했거나 공유 실패 시 다운로드로 폴백
      }
    }
    selectedFiles.forEach((file, i) => {
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name || `withpic_${i + 1}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    });
  }, [selectedFiles]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black px-4 py-10 sm:px-8">
      <main className="mx-auto flex max-w-3xl flex-col gap-8">
        <header>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            WithPic
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            사진 폴더에서 ‘나’와 ‘친구’가 함께 나온 사진만 AI가 골라줍니다.
          </p>
        </header>

        <section className="grid grid-cols-2 gap-4">
          <RefPicker
            label="1. 내 얼굴 사진"
            file={refMe}
            onChange={setRefMe}
          />
          <RefPicker
            label="2. 친구 얼굴 사진"
            file={refFriend}
            onChange={setRefFriend}
          />
        </section>

        <section>
          <label
            className={`flex h-24 w-full cursor-pointer items-center justify-center rounded-xl border-2 border-dashed text-sm font-medium ${
              canStart
                ? "border-zinc-400 text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
                : "border-zinc-200 text-zinc-400 dark:border-zinc-800"
            }`}
          >
            3. 전체 사진 폴더 선택
            <input
              type="file"
              multiple
              webkitdirectory=""
              directory=""
              className="hidden"
              disabled={!canStart}
              onChange={handleFolderChange}
            />
          </label>
          {!refMe || !refFriend ? (
            <p className="mt-2 text-xs text-zinc-400">
              먼저 기준 얼굴 사진 2장을 선택해주세요.
            </p>
          ) : null}
        </section>

        {isProcessing && (
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            분석 중... ({progress.done}/{progress.total})
          </p>
        )}
        {error && <p className="text-sm text-red-500">{error}</p>}

        {results.length > 0 && (
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                결과 ({results.length}장 중 {selectedFiles.length}장 선택)
              </h2>
              <button
                onClick={handleShareOrDownload}
                disabled={selectedFiles.length === 0}
                className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-40 dark:bg-zinc-50 dark:text-zinc-900"
              >
                선택 사진 공유/다운로드
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {results.map((r) => {
                const k = keyOf(r.file);
                const isSelected = selected.has(k);
                return (
                  <button
                    key={k}
                    onClick={() => toggleSelect(r.file)}
                    className={`relative overflow-hidden rounded-lg border-2 ${
                      isSelected
                        ? "border-zinc-900 dark:border-zinc-50"
                        : "border-transparent opacity-50"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.url}
                      alt={r.file.name}
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function RefPicker({ label, file, onChange }) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  return (
    <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-zinc-200 p-3 text-center dark:border-zinc-800">
      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-200">
        {label}
      </span>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={label} className="h-20 w-20 rounded-full object-cover" />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-zinc-100 text-xs text-zinc-400 dark:bg-zinc-900">
          선택
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </label>
  );
}

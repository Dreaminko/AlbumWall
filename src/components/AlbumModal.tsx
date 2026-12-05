"use client";

import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_IN, EASE_OUT } from "@/lib/motion";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface AlbumModalProps {
  slug: string;
  children: React.ReactNode;
}

export default function AlbumModal({ slug, children }: AlbumModalProps) {
  const router = useRouter();
  const reduceMotion = !!useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [closingState, setClosingState] = useState<{ slug: string; id: number } | null>(null);
  const nextIdRef = useRef(1);
  const navigatedIdRef = useRef(0);
  const isClosing = closingState?.slug === slug;

  const onDismiss = useCallback(() => {
    if (isClosing) return;
    if (reduceMotion) {
      router.back();
      return;
    }
    setClosingState({ slug, id: nextIdRef.current++ });
  }, [isClosing, reduceMotion, router, slug]);

  // 在绘制前锁定根滚动并释放 html 的 scrollbar-gutter，保持背景页宽不变且弹窗滚动条对齐最外侧
  useIsomorphicLayoutEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const beforeWidth = html.clientWidth;
    const previousHtmlOverflow = html.style.overflow;
    const previousHtmlScrollbarGutter = html.style.scrollbarGutter;
    const previousBodyOverflow = body.style.overflow;
    const previousBodyPaddingRight = body.style.paddingRight;
    const previousScrollbarComp = html.style.getPropertyValue("--scrollbar-comp");

    html.style.scrollbarGutter = "auto";
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";

    const delta = html.clientWidth - beforeWidth;
    if (delta > 0) {
      const computedPaddingRight = parseFloat(getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${computedPaddingRight + delta}px`;
      html.style.setProperty("--scrollbar-comp", `${delta}px`);
    }

    return () => {
      html.style.scrollbarGutter = previousHtmlScrollbarGutter;
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.paddingRight = previousBodyPaddingRight;
      if (previousScrollbarComp) {
        html.style.setProperty("--scrollbar-comp", previousScrollbarComp);
      } else {
        html.style.removeProperty("--scrollbar-comp");
      }
    };
  }, []);

  // 将焦点放入 Modal，并在关闭后恢复到打开它的元素
  useEffect(() => {
    const previousActiveElement = document.activeElement as HTMLElement | null;

    closeButtonRef.current?.focus({ preventScroll: true });

    return () => {
      previousActiveElement?.focus({ preventScroll: true });
    };
  }, []);

  // 切换专辑时将弹窗内容重置回顶部
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [slug]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onDismiss();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onDismiss]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Album detail"
      className={`fixed inset-0 z-50 bg-white ${isClosing ? "pointer-events-none" : ""}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: isClosing ? 0 : 1 }}
      transition={{
        duration: reduceMotion ? 0 : isClosing ? 0.18 : 0.22,
        ease: isClosing ? EASE_IN : EASE_OUT,
      }}
      onAnimationComplete={() => {
        if (closingState?.slug === slug && navigatedIdRef.current !== closingState.id) {
          navigatedIdRef.current = closingState.id;
          router.back();
        }
      }}
    >
      {/* 返回按钮 */}
      <button
        ref={closeButtonRef}
        type="button"
        onClick={onDismiss}
        className="fixed top-4 left-4 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/75 text-gray-700 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.08)] transition-[background-color,box-shadow,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/95 hover:text-gray-900 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] focus-visible:ring-offset-2 motion-reduce:transition-none"
        aria-label="Close album detail"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 19l-7-7 7-7"
          />
        </svg>
      </button>

      {/* 内容 */}
      <div ref={scrollRef} className="h-full overflow-y-auto [scrollbar-gutter:stable]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slug}
            className="min-h-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              transition: { duration: reduceMotion ? 0 : 0.14, ease: EASE_IN },
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
              ease: EASE_OUT,
            }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

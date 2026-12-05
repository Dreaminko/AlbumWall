"use client";

import { useRouter, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";

interface RandomAlbumButtonProps {
  slugs: string[];
}

export default function RandomAlbumButton({ slugs }: RandomAlbumButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = !!useReducedMotion();
  const [rollCount, setRollCount] = useState(0);

  const handleClick = useCallback(() => {
    if (slugs.length === 0) return;

    setRollCount((count) => count + 1);

    const isOnAlbumPage = pathname.startsWith("/album/");
    let currentSlug: string | null = null;
    if (isOnAlbumPage) {
      const rawSlug = pathname.slice("/album/".length);
      try {
        currentSlug = decodeURIComponent(rawSlug);
      } catch {
        currentSlug = rawSlug;
      }
    }

    const candidates =
      slugs.length > 1 ? slugs.filter((slug) => slug !== currentSlug) : slugs;

    const randomSlug =
      candidates[Math.floor(Math.random() * candidates.length)];

    const target = `/album/${randomSlug}`;
    if (isOnAlbumPage) {
      router.replace(target, { scroll: false });
    } else {
      router.push(target, { scroll: false });
    }
  }, [router, pathname, slugs]);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="随机跳转一张专辑"
      title="随机跳转一张专辑"
      className="fixed top-4 right-[calc(1rem+var(--scrollbar-comp,0px))] z-[60] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/75 text-gray-700 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.08)] transition-[background-color,box-shadow,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/95 hover:text-gray-900 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] focus-visible:ring-offset-2 motion-reduce:transition-none"
    >
      <motion.svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        animate={{ rotate: reduceMotion ? 0 : rollCount * 180 }}
        transition={{ duration: reduceMotion ? 0 : 0.36, ease: EASE_OUT }}
      >
        <rect x="3" y="3" width="18" height="18" rx="4" />
        <circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="16" cy="8" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="8" cy="16" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="16" cy="16" r="1.4" fill="currentColor" stroke="none" />
      </motion.svg>
    </button>
  );
}

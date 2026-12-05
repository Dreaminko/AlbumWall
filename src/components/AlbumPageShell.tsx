"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import BackButton from "@/app/album/[slug]/back-button";
import { EASE_IN, EASE_OUT } from "@/lib/motion";

interface AlbumPageShellProps {
  slug: string;
  children: React.ReactNode;
}

export default function AlbumPageShell({ slug, children }: AlbumPageShellProps) {
  const router = useRouter();
  const reduceMotion = !!useReducedMotion();
  const [closingState, setClosingState] = useState<{ slug: string; id: number } | null>(null);
  const nextIdRef = useRef(1);
  const navigatedIdRef = useRef(0);
  const isClosing = closingState?.slug === slug;

  const navigateBack = useCallback(() => {
    let cameFromHome = false;
    if (document.referrer) {
      try {
        const referrerUrl = new URL(document.referrer);
        cameFromHome =
          referrerUrl.origin === window.location.origin &&
          referrerUrl.pathname === "/";
      } catch {
        cameFromHome = false;
      }
    }

    if (cameFromHome) {
      router.back();
    } else {
      router.push("/");
    }
  }, [router]);

  const handleBack = useCallback(() => {
    if (isClosing) return;
    if (reduceMotion) {
      navigateBack();
      return;
    }
    setClosingState({ slug, id: nextIdRef.current++ });
  }, [isClosing, navigateBack, reduceMotion, slug]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  return (
    <main className="min-h-screen bg-white">
      <BackButton onBack={handleBack} />
      <motion.div
        className={`min-h-screen ${isClosing ? "pointer-events-none" : ""}`}
        animate={{ opacity: isClosing ? 0 : 1 }}
        transition={{
          duration: reduceMotion ? 0 : isClosing ? 0.18 : 0.24,
          ease: isClosing ? EASE_IN : EASE_OUT,
        }}
        onAnimationComplete={() => {
          if (closingState?.slug === slug && navigatedIdRef.current !== closingState.id) {
            navigatedIdRef.current = closingState.id;
            navigateBack();
          }
        }}
      >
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
      </motion.div>
    </main>
  );
}

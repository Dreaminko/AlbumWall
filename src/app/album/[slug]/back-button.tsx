"use client";

import { useRouter } from "next/navigation";

interface BackButtonProps {
  onBack?: () => void;
}

export default function BackButton({ onBack }: BackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }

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
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="fixed top-4 left-4 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-black/10 bg-white/75 text-gray-700 backdrop-blur-md shadow-[0_2px_12px_rgba(0,0,0,0.08)] transition-[background-color,box-shadow,color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white/95 hover:text-gray-900 hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] focus-visible:ring-offset-2 motion-reduce:transition-none"
      aria-label="Go back"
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
  );
}

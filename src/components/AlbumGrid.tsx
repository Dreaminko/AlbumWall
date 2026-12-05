"use client";

import { useMemo, useState, type Ref } from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "framer-motion";
import type { Album } from "@/types/album";
import { filterAlbums, getAlbumTags, type AlbumTag } from "@/lib/album-filters";
import { DURATION, EASE_IN, EASE_OUT } from "@/lib/motion";
import AlbumCard from "./AlbumCard";
import AlbumFilters from "./AlbumFilters";

function AnimatedAlbum({
  ref,
  album,
  reduceMotion,
}: {
  ref?: Ref<HTMLDivElement>;
  album: Album;
  reduceMotion: boolean;
}) {
  const isPresent = useIsPresent();
  return (
    <motion.div
      ref={ref}
      layout="position"
      inert={!isPresent}
      className={isPresent ? "relative z-10 hover:z-20 focus-within:z-20" : "pointer-events-none z-0"}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={
        reduceMotion
          ? { opacity: 0 }
          : {
              opacity: 0,
              scale: 0.96,
              transition: { duration: DURATION.exit, ease: EASE_IN },
            }
      }
      transition={{
        duration: reduceMotion ? 0 : DURATION.enter,
        ease: EASE_OUT,
        layout: { duration: reduceMotion ? 0 : DURATION.layout, ease: EASE_OUT },
      }}
    >
      <AlbumCard album={album} />
    </motion.div>
  );
}

export default function AlbumGrid({ albums }: { albums: Album[] }) {
  const [selected, setSelected] = useState<AlbumTag | null>(null);
  const tags = useMemo(() => getAlbumTags(albums), [albums]);
  const filtered = filterAlbums(albums, selected);
  const reduceMotion = !!useReducedMotion();

  if (albums.length === 0) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-gray-400">
        <p className="text-lg">暂无专辑</p>
      </div>
    );
  }

  return (
    <>
      <AlbumFilters tags={tags} selected={selected} onSelect={setSelected} />
      <p role="status" className="sr-only">
        {filtered.length} 张专辑
      </p>
      <div className="relative grid grid-cols-2 gap-4 p-4 pt-0 sm:grid-cols-3 lg:grid-cols-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((album) => (
            <AnimatedAlbum key={album.slug} album={album} reduceMotion={reduceMotion} />
          ))}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {filtered.length === 0 && (
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE_OUT }}
            className="py-16 text-center text-gray-500"
          >
            <p>没有匹配的专辑</p>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="mt-3 min-h-11 cursor-pointer text-[#0071e3] underline"
            >
              显示全部
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

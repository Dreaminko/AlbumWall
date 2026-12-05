import { Fragment } from "react";
import Image from "next/image";
import { ReviewContent } from "./ReviewContent";
import type { Album } from "@/types/album";

interface AlbumDetailProps {
  album: Album;
}

export default function AlbumDetail({ album }: AlbumDetailProps) {
  const metaItems = [
    album.genre?.trim()
      ? { key: "genre", text: album.genre.trim(), medium: true }
      : null,
    album.year > 0 ? { key: "year", text: String(album.year) } : null,
    album.trackCount > 0
      ? { key: "tracks", text: `${album.trackCount} tracks` }
      : null,
    album.date?.trim() ? { key: "date", text: album.date.trim() } : null,
  ].filter((item): item is { key: string; text: string; medium?: boolean } =>
    Boolean(item),
  );

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* 封面区域 */}
      <div className="shrink-0 lg:sticky lg:top-0 lg:h-screen lg:w-1/2 lg:self-start">
        <div className="relative aspect-square w-full bg-gray-100 lg:h-full lg:aspect-auto">
          {album.coverUrl ? (
            <Image
              src={album.coverUrl}
              alt={album.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              preload
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gray-200 text-gray-400">
              <svg
                className="h-16 w-16"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                />
              </svg>
            </div>
          )}
        </div>
      </div>

      {/* 乐评区域 */}
      <div className="lg:w-1/2">
        <div className="px-6 py-8 lg:px-10 lg:py-12">
          {/* 元数据 */}
          <div className="mb-8 lg:pr-14">
            <h1 className="text-3xl font-bold leading-tight">{album.name}</h1>
            <p className="mt-2 text-xl text-gray-500">{album.artist}</p>
            {metaItems.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-gray-400">
                {metaItems.map((item, index) => (
                  <Fragment key={item.key}>
                    {index > 0 && <span aria-hidden="true">·</span>}
                    <span className={item.medium ? "font-medium text-gray-400" : undefined}>
                      {item.text}
                    </span>
                  </Fragment>
                ))}
              </div>
            )}
          </div>

          {/* MDX 乐评内容 */}
          <div className="prose">
            <ReviewContent slug={album.slug} />
          </div>
        </div>
      </div>
    </div>
  );
}

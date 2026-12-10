import { useState } from "react";

import { cn } from "@/lib/utils/cn.js";

import { Carousel } from "../Carousel.js";
import { PlayOverlay } from "../PlayOverlay.js";
import { LightBox, type LightboxItem } from "./LightBox.js";

export type MediaItem = LightboxItem & { thumbnail?: string };

type Props = {
  items: MediaItem[];
  labels?: Partial<Record<"previous" | "next" | "figure" | "close", string>>;
  animate?: boolean;
  videoClassName?: string;
};

export function MediaGallery({
  items,
  labels,
  animate,
  videoClassName,
}: Props) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [openLightBox, setOpenLightBox] = useState(false);

  return (
    <>
      <Carousel
        items={items.map((item, i) => ({
          title: item.title,
          content:
            item.type === "image" ? (
              <img
                className="border border-line rounded"
                src={item.src}
                alt={item.alt}
                // the same img is used as a thumbnail — only the current
                // slide opens the lightbox, others just navigate
                onClick={() => {
                  if (i === slideIndex) setOpenLightBox(true);
                }}
              />
            ) : item.type === "video" ? (
              <PlayOverlay>
                <video
                  className={cn(
                    "border border-line rounded aspect-video max-w-full",
                    videoClassName,
                  )}
                  src={item.src}
                  poster={item.thumbnail}
                  onClick={() => {
                    if (i === slideIndex) setOpenLightBox(true);
                  }}
                />
              </PlayOverlay>
            ) : (
              <iframe
                className={cn(
                  "border border-line rounded aspect-video max-w-full",
                  videoClassName,
                )}
                src={item.src}
                title={item.title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ),
          thumbnail: item.thumbnail && (
            <PlayOverlay>
              <img
                className="border border-line rounded w-full"
                src={item.thumbnail}
                alt={item.title}
              />
            </PlayOverlay>
          ),
        }))}
        labels={labels}
        index={slideIndex}
        onChange={setSlideIndex}
        animate={animate}
      />
      <LightBox
        items={items}
        labels={labels}
        isOpen={openLightBox}
        index={slideIndex}
        onChange={setSlideIndex}
        onClose={() => setOpenLightBox(false)}
      />
    </>
  );
}

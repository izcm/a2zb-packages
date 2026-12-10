import type { ReactNode } from "react";

import { RoundIconBtn } from "@/components/input/buttons/RoundIconBtn.js";
import { useSlides } from "@/hooks/use-slides.js";
import { ArrowLeft, ArrowRight } from "@/lib/icons.js";
import { cn } from "@/lib/utils/cn.js";

export type CarouselItem = {
  content: ReactNode;
  thumbnail?: ReactNode;
  title: string;
};

const defaultLabels = { previous: "Previous", next: "Next", figure: "FIG." };

type Props = {
  items: CarouselItem[];
  labels?: Partial<typeof defaultLabels>;

  defaultIndex?: number; // where to start when uncontrolled

  // pass if parent controls the index
  index?: number;
  onChange?: (i: number) => void;

  animate?: boolean;

  className?: string;
};

// https://www.youtube.com/watch?v=HXIHpDnsizk&list=PLZlA0Gpn_vH8mpXIUHjWoMAAgoCEinL0R&index=67
// have a look at carousel animations

const pad = (n: number) => String(n).padStart(2, "0");

export function Carousel({
  items,
  labels: labelsProp,
  index: indexProp,
  defaultIndex,
  onChange,
  animate = true,
  className,
}: Props) {
  const labels = { ...defaultLabels, ...labelsProp };
  const { index, direction, prev, next, goTo } = useSlides({
    count: items.length,
    index: indexProp,
    defaultIndex,
    onChange,
  });

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <CarouselSlide
        key={index}
        item={items[index]}
        direction={direction}
        animate={animate}
      />
      <CarouselBar
        figure={labels.figure}
        title={items[index].title}
        index={index}
        count={items.length}
        labels={labels}
        prev={prev}
        next={next}
      />
      <CarouselThumbnails items={items} index={index} goTo={goTo} />
    </div>
  );
}

export function CarouselSlide({
  item,
  direction,
  animate = true,
}: {
  item: CarouselItem;
  direction: "left" | "right";
  animate?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex-1 self-center rounded-lg overflow-hidden cursor-pointer",
        animate && direction === "right" && "in-from-right",
        animate && direction === "left" && "in-from-left",
      )}
    >
      {item.content}
    </div>
  );
}

export function CarouselBar({
  figure,
  title,
  index,
  count,
  labels,
  prev,
  next,
}: {
  figure: string;
  title: string;
  index: number;
  count: number;
  labels: { previous: string; next: string };
  prev: () => void;
  next: () => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-3 font-mono tracking-wider text-xs text-subtle">
        <span className="whitespace-nowrap">
          {figure} {pad(index + 1)} – {title}
        </span>
        <span className="whitespace-nowrap ml-auto">
          {pad(index + 1)} / {pad(count)}
        </span>

        <div className="flex gap-2">
          {[
            { onClick: prev, label: labels.previous, Icon: ArrowLeft },
            { onClick: next, label: labels.next, Icon: ArrowRight },
          ].map(({ onClick, label, Icon }) => (
            <RoundIconBtn
              key={label}
              aria-label={label}
              onClick={onClick}
              className="border rounded-sm size-7 border-line bg-raised hover:bg-ground hover:border-accent"
            >
              <Icon className="size-4" strokeWidth={1.8} />
            </RoundIconBtn>
          ))}
        </div>
      </div>
      <div className="horizontal-line mt-2" />
    </div>
  );
}

export function CarouselThumbnails({
  items,
  index,
  goTo,
}: {
  items: CarouselItem[];
  index: number;
  goTo: (i: number) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {items.map((item, i) => (
        <div
          onClick={() => goTo(i)}
          className={cn(
            "cursor-pointer rounded border border-transparent p-0.5 aspect-video bg-black overflow-hidden flex items-center justify-center *:max-w-full *:max-h-full",
            i !== index && "hover:border-accent/60",
            i === index && "border border-accent hover:",
          )}
          key={i}
        >
          {item.thumbnail ?? item.content}
        </div>
      ))}
    </div>
  );
}

export function CarouselDots({
  count,
  index,
  goTo,
}: {
  count: number;
  index: number;
  goTo: (i: number) => void;
}) {
  return (
    <div className="flex self-center gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <button
          type="button"
          key={i}
          onClick={() => goTo(i)}
          aria-label={`Go to item ${i + 1}`}
          className={cn(
            "bg-accent rounded-full size-2 opacity-20 cursor-pointer",
            i !== index && "hover:opacity-50",
            i === index && "opacity-100",
          )}
        />
      ))}
    </div>
  );
}

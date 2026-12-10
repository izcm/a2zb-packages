import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";

import { useControllableState } from "@/hooks/use-controllable-state.js";

export type LightboxItem =
  | { type: "image"; src: string; title: string; alt: string }
  | { type: "video"; src: string; title: string }
  | { type: "youtube"; src: string; title: string };

declare module "yet-another-react-lightbox" {
  interface SlideTypes {
    video: { type: "video"; src: string };
    youtube: { type: "youtube"; src: string; title?: string };
  }
}

const defaultLabels = { close: "Close", previous: "Previous", next: "Next" };

type Props = {
  items: LightboxItem[];
  labels?: Partial<typeof defaultLabels>;

  defaultIndex?: number; // where to start when uncontrolled
  isOpen: boolean;
  onClose: () => void;

  // pass if parent controls the index
  index?: number;
  onChange?: (i: number) => void;
};

export function LightBox({
  items,
  labels: labelsProp,
  index: indexProp,
  defaultIndex,
  onChange,
  isOpen,
  onClose,
}: Props) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [index, setIndex] = useControllableState(
    indexProp,
    defaultIndex ?? 0,
    onChange,
  );

  return (
    <Lightbox
      open={isOpen}
      close={onClose}
      index={index}
      on={{ view: ({ index }) => setIndex(index) }}
      slides={items}
      labels={{
        Previous: labels.previous,
        Next: labels.next,
        Close: labels.close,
      }}
      styles={{
        container: {
          backgroundColor: "rgb(0 0 0 / 0.4)",
          backdropFilter: "blur(8px)",
        },
      }}
      render={{
        slide: ({ slide, offset, rect }) => {
          if (slide.type === "video") {
            return (
              <video
                src={slide.src}
                controls
                className="rounded-lg max-h-full max-w-full"
              />
            );
          }
          if (slide.type === "youtube") {
            if (offset !== 0) return null;
            const width = Math.min(rect.width, rect.height * (16 / 9));
            return (
              <iframe
                src={slide.src}
                title={slide.title}
                style={{ width }}
                className="aspect-video rounded-lg"
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            );
          }
          return undefined;
        },
      }}
    />
  );
}

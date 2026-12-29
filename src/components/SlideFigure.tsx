import { SLIDE_DIAGRAMS, type SlideDiagramMeta } from "../data/slideDiagrams";

interface SlideFigureProps {
  diagramId: string;
  onZoom: (diagram: SlideDiagramMeta) => void;
  maxHeight?: number;
  wide?: boolean;
}

export function SlideFigure({ diagramId, onZoom, maxHeight, wide }: SlideFigureProps) {
  const diagram = SLIDE_DIAGRAMS[diagramId];
  if (!diagram) return null;

  return (
    <figure className="slide-fig">
      <button
        type="button"
        className="slide-fig-btn"
        onClick={() => onZoom(diagram)}
        aria-label={`Zoom diagram: ${diagram.title}`}
      >
        <img
          src={diagram.src}
          alt={diagram.title}
          loading="lazy"
          decoding="async"
          className={`slide-fig-img is-adaptive${wide ? " is-wide" : ""}`}
          style={maxHeight ? { maxHeight: `${maxHeight}px` } : undefined}
        />
      </button>
      <figcaption className="slide-fig-cap">
        <div className="slide-fig-cap-text">
          <strong>{diagram.title}</strong>
          {diagram.caption}
        </div>
        <button
          type="button"
          className="btn-flat slide-fig-zoom-btn"
          onClick={() => onZoom(diagram)}
        >
          Zoom
        </button>
      </figcaption>
    </figure>
  );
}

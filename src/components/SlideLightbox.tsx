import { useEffect, useRef, useState } from "react";
import type { SlideDiagramMeta } from "../data/slideDiagrams";

interface SlideLightboxProps {
  diagram: SlideDiagramMeta | null;
  onClose: () => void;
}

export function SlideLightbox({ diagram, onClose }: SlideLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [zoomed, setZoomed] = useState(false);
  const [adaptiveInk, setAdaptiveInk] = useState(true);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (diagram) {
      setZoomed(false);
      setAdaptiveInk(true);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [diagram]);

  // Safari fallback for <dialog closedby="any"> light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    let cleanupFallback = () => {};
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onDown);
      dialog.addEventListener("pointerup", onUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onDown);
        dialog.removeEventListener("pointerup", onUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback();
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="slide-lightbox"
      aria-labelledby="lightbox-title"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="lb-head">
        <div>
          <h1 id="lightbox-title">{diagram?.title ?? "Diagram"}</h1>
        </div>
        <div className="lb-actions">
          <button
            type="button"
            className={`btn-flat${zoomed ? " is-active" : ""}`}
            aria-pressed={zoomed}
            onClick={() => setZoomed((z) => !z)}
          >
            {zoomed ? "Zoom 1×" : "Zoom 1.55×"}
          </button>
          <button
            type="button"
            className={`btn-flat${!adaptiveInk ? " is-active" : ""}`}
            aria-pressed={!adaptiveInk}
            onClick={() => setAdaptiveInk((a) => !a)}
          >
            {adaptiveInk ? "Original White" : "Adaptive Ink"}
          </button>
          <form method="dialog" style={{ margin: 0 }}>
            <button type="submit" className="btn-flat" autoFocus>
              Close
            </button>
          </form>
        </div>
      </div>

      <div className={`lb-stage${!adaptiveInk ? " is-original-white" : ""}`}>
        {diagram && (
          <img
            src={diagram.src}
            alt={`${diagram.title} — ${diagram.caption}`}
            className={`lb-img${zoomed ? " is-zoomed" : ""}${adaptiveInk ? " is-adaptive" : ""}`}
          />
        )}
      </div>

      <div className="lb-foot">{diagram?.caption}</div>
    </dialog>
  );
}

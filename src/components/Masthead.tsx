import { useEffect, useRef } from "react";

interface MastheadProps {
  filterQuery: string;
  onFilterChange: (q: string) => void;
  matchSummary: string;
  onToggleTheme: () => void;
}

export function Masthead({
  filterQuery,
  onFilterChange,
  matchSummary,
  onToggleTheme,
}: MastheadProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement;
      const inField = active && /INPUT|SELECT|TEXTAREA/.test(active.tagName);
      if (e.key === "/" && active !== inputRef.current && !inField) {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (e.key === "Escape" && active === inputRef.current) {
        onFilterChange("");
        inputRef.current?.blur();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onFilterChange]);

  return (
    <header className="masthead">
      <nav className="rail" aria-label="Chapter navigation">
        <a href="#ch02"><span className="rail-dot dot-ch02" aria-hidden="true" /><span className="num">02</span> Application</a>
        <a href="#ch03"><span className="rail-dot dot-ch03" aria-hidden="true" /><span className="num">03</span> Transport</a>
        <a href="#ch04"><span className="rail-dot dot-ch04" aria-hidden="true" /><span className="num">04</span> Data Plane</a>
        <a href="#ch05"><span className="rail-dot dot-ch05" aria-hidden="true" /><span className="num">05</span> Control Plane</a>
        <span className="rail-sep" aria-hidden="true" />
        <a href="#ch06" className="is-basic"><span className="rail-dot dot-ch06" aria-hidden="true" /><span className="num">06</span> Link</a>
        <a href="#ch07" className="is-basic"><span className="rail-dot dot-ch07" aria-hidden="true" /><span className="num">07</span> Wireless</a>
        <a href="#ch08" className="is-basic"><span className="rail-dot dot-ch08" aria-hidden="true" /><span className="num">08</span> Security</a>
        <span className="rail-sep" aria-hidden="true" />
        <a href="#matrix">Matrix</a>
        <a href="#formulas">Formulas</a>
        <a href="#review">Review</a>
      </nav>
      <div className="mast-tools">
        <div className="filter-wrap">
          <input
            ref={inputRef}
            type="search"
            value={filterQuery}
            onChange={(e) => onFilterChange(e.target.value)}
            placeholder="Filter… (/)"
            aria-label="Filter sections"
          />
          <span className="filter-count">{matchSummary}</span>
        </div>
        <button
          type="button"
          className="btn-flat theme-btn"
          onClick={onToggleTheme}
          aria-label="Toggle color scheme"
        >
          <span className="opt-dark">
            <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M13.5 10.2A6 6 0 0 1 5.8 2.5a6.5 6.5 0 1 0 7.7 7.7Z" fill="currentColor" />
            </svg>
            Dark
          </span>
          <span className="opt-light">
            <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="3.2" fill="currentColor" />
              <path
                d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M13 3l-1.4 1.4M4.4 11.6L3 13"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            Light
          </span>
        </button>
      </div>
    </header>
  );
}

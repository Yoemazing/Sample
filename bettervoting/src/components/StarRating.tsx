"use client";
import { useState, useMemo } from "react";

type StarRatingProps = {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  label?: string;
  id?: string;
};

export default function StarRating({ value, onChange, max = 5, label, id }: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const filled = useMemo(() => hover ?? value, [hover, value]);

  return (
    <div className="flex items-center gap-2">
      {label && (
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
      )}
      <div
        role="slider"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
        className="flex items-center gap-1"
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") onChange(Math.max(0, value - 1));
          if (e.key === "ArrowRight") onChange(Math.min(max, value + 1));
        }}
      >
        {Array.from({ length: max }).map((_, i) => {
          const level = i + 1;
          const active = filled >= level;
          return (
            <button
              key={level}
              type="button"
              aria-pressed={value >= level}
              onMouseEnter={() => setHover(level)}
              onMouseLeave={() => setHover(null)}
              onFocus={() => setHover(level)}
              onBlur={() => setHover(null)}
              onClick={() => onChange(level)}
              className={`h-8 w-8 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                active ? "bg-sky-500" : "bg-slate-200 dark:bg-slate-700"
              }`}
            />
          );
        })}
        <button
          type="button"
          onClick={() => onChange(0)}
          className="ml-2 text-sm text-slate-600 underline hover:text-slate-900 dark:text-slate-300"
        >
          Clear
        </button>
      </div>
    </div>
  );
}

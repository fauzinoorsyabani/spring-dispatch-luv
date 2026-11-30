import { useMemo } from "react";

const PALETTES = [
  ["#ffe3ec", "#f9b6c8", "#F7D560"],
  ["#ffd6e0", "#ee8fa6", "#FFF3B0"],
  ["#FFFFFF", "#ffe8f0", "#F6C945"],
  ["#FBD3A8", "#F4A261", "#FFF3B0"],
  ["#E4C1F9", "#D3A4F9", "#FCEFB4"],
];

/**
 * Pure CSS-animated rising flower garden (zero JS animation overhead on mobile).
 */
export default function FlowerGarden() {
  const flowers = useMemo(() => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 640;
    const count = isMobile ? 7 : 11;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${(i / (count - 1)) * 92 + 2}%`,
      height: 95 + ((i * 29) % 65),
      palette: PALETTES[i % PALETTES.length],
      delay: `${(i % 4) * 0.12}s`,
    }));
  }, []);

  return (
    <div className="flower-garden" aria-hidden="true">
      {flowers.map((f) => (
        <div
          key={f.id}
          className="garden-flower"
          style={{ left: f.left, animationDelay: `${f.delay}, ${f.delay}` }}
        >
          <svg
            width="68"
            height={f.height}
            viewBox="0 0 74 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M37 140 Q34 95 37 42" stroke="#5E7D52" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M36 104 Q16 96 14 78 Q30 82 36 104Z" fill="#89A87D" />
            <path d="M37 88 Q58 80 60 62 Q44 66 37 88Z" fill="#A3BE97" />
            <g transform="translate(37, 36)">
              <ellipse cx="0" cy="-16" rx="9" ry="15" fill={f.palette[0]} />
              <ellipse cx="0" cy="-16" rx="9" ry="15" fill={f.palette[1]} transform="rotate(72)" />
              <ellipse cx="0" cy="-16" rx="9" ry="15" fill={f.palette[0]} transform="rotate(144)" />
              <ellipse cx="0" cy="-16" rx="9" ry="15" fill={f.palette[1]} transform="rotate(216)" />
              <ellipse cx="0" cy="-16" rx="9" ry="15" fill={f.palette[0]} transform="rotate(288)" />
              <circle cx="0" cy="0" r="8.5" fill={f.palette[2]} />
            </g>
          </svg>
        </div>
      ))}
    </div>
  );
}

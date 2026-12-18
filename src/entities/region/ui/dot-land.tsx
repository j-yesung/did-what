import { useId } from "react";

import { createNationalPaths, getActivityLevel, NATIONAL_MAP_CELL_STYLE } from "../model/korea-map";
import type { RegionCode } from "../model/region";

const paths = Array.from(createNationalPaths());
const { size, pitch, radius } = NATIONAL_MAP_CELL_STYLE;
const inset = (pitch - size) / 2;
const colors = [
  "color-mix(in srgb, var(--map-line) 40%, transparent)",
  ...[1, 2, 3, 4].map((level) => `var(--map-level-${level})`),
];

export function DotLandMap({ counts }: { counts: ReadonlyMap<RegionCode, number> }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className="block w-full" viewBox="0 0 390 531">
      <defs>
        {colors.map((color, level) => (
          <pattern key={color} id={`${id}-${level}`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
            <rect x={inset} y={inset} width={size} height={size} rx={radius} fill={color} />
          </pattern>
        ))}
      </defs>
      {paths.map(([code, path]) => {
        const level = getActivityLevel(counts.get(code) ?? 0);
        return <path key={code} d={path} fill={`url(#${id}-${level})`} />;
      })}
    </svg>
  );
}

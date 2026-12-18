import { useId, useMemo } from "react";

import { createNationalActivityCells, NATIONAL_MAP_CELL_STYLE, type RecordLocation } from "../model/korea-map";

const { size, pitch, radius, width, height } = NATIONAL_MAP_CELL_STYLE;
const inset = (pitch - size) / 2;
const colors = [
  "color-mix(in srgb, var(--map-line) 40%, transparent)",
  ...[1, 2, 3, 4].map((level) => `var(--map-level-${level})`),
];

export function DotLandMap({ visits }: { visits: readonly Omit<RecordLocation, "id">[] }) {
  const id = useId();
  const paths = useMemo(() => {
    const levels = colors.map(() => "");
    for (const { x, y, level } of createNationalActivityCells(visits)) {
      levels[level] += `M${x} ${y}h${pitch}v${pitch}h-${pitch}Z`;
    }
    return levels;
  }, [visits]);
  return (
    <svg aria-hidden="true" className="block w-full" viewBox={`0 0 ${width} ${height}`}>
      <defs>
        {colors.map((color, level) => (
          <pattern key={color} id={`${id}-${level}`} width={pitch} height={pitch} patternUnits="userSpaceOnUse">
            <rect x={inset} y={inset} width={size} height={size} rx={radius} fill={color} />
          </pattern>
        ))}
      </defs>
      {paths.map((path, level) => path && <path key={colors[level]} d={path} fill={`url(#${id}-${level})`} />)}
    </svg>
  );
}

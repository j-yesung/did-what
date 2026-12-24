const TOOLBAR_PATHS = ["/", "/records", "/places", "/settings"];

export const DRILL_ROUTES = [
  { from: ["/"], to: "/anniversaries" },
  { from: ["/"], to: "/regions" },
  { from: ["/", "/regions"], to: "/regions/*" },
  { from: [...TOOLBAR_PATHS, "/places/*", "/regions/*"], to: "/records/new" },
  { from: TOOLBAR_PATHS, to: "/notifications" },
  { from: ["/", "/places", "/regions/*"], to: "/places/*" },
];

export const TAB_CREATE_ROUTES = DRILL_ROUTES.map((route) =>
  route.to === "/records/new" ? { ...route, from: route.from.filter((path) => !TOOLBAR_PATHS.includes(path)) } : route,
);

const matchesRoute = (pattern: string, path: string | null) => {
  if (path === null) return false;
  return pattern.endsWith("/*") ? path.startsWith(pattern.slice(0, -1)) : path === pattern;
};

export const isDrill = (from: string | null, to: string | null, routes = DRILL_ROUTES) => {
  return routes.some(
    (route) => matchesRoute(route.to, to) && route.from.some((pattern) => matchesRoute(pattern, from)),
  );
};

export const isDrillPath = (path: string | null) => {
  return DRILL_ROUTES.some((route) => [route.to, ...route.from].some((pattern) => matchesRoute(pattern, path)));
};

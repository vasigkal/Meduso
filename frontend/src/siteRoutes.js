export function localeFromPath(pathname) {
  const match = pathname.match(/^\/(en|el)(?:[/?#]|$)/);
  return match?.[1];
}

export function localizedPath(path, language) {
  const locale = localeFromPath(path);
  const suffix = locale ? path.slice(locale.length + 1) : path;
  return `/${language}${suffix === "/" ? "" : suffix}`;
}

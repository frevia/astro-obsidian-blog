import { stripBase } from "./withBase";

export function isHeaderPathActive(pathname: string, href: string) {
  const path = stripBase(pathname).replace(/\/+$/, "") || "/";
  const matches = (target: string) =>
    path === target || (target !== "/" && path.startsWith(target + "/"));

  return (
    matches(href) ||
    (href === "/posts" && matches("/tags")) ||
    (href === "/footprint" && matches("/album"))
  );
}

export const BASE = "";
/** Site link: L("portfolio") -> /portfolio, L() -> / */
export const L = (path = "") => (path ? `/${path.replace(/^\//, "")}` : "/");

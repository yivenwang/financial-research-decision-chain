// The exported portfolio runs under a repository path. Self-hosted routes use the origin root.
export const isShowcase = process.env.NEXT_PUBLIC_BEACON_SHOWCASE === "true";

export function sitePath(path: string) {
  return (process.env.NEXT_PUBLIC_BEACON_BASE_PATH ?? "") + path;
}

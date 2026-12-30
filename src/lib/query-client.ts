import { QueryClient } from "@tanstack/react-query";
export function createQueryClient() {
  const client = new QueryClient();
  const element =
    typeof document !== "undefined"
      ? document.getElementById("commityard-page-data")
      : null;
  if (element)
    try {
      const seeds = JSON.parse(element.textContent || "[]");
      if (Array.isArray(seeds))
        for (const seed of seeds) {
          if (
            Array.isArray(seed.key) &&
            [
              "post",
              "postPage",
              "categories",
              "aboutProfile",
              "publishedPosts",
            ].includes(seed.key[0])
          )
            client.setQueryData(seed.key, seed.data);
        }
      element.remove();
    } catch {
      /* Public API queries remain the fallback if HTML data is unavailable. */
    }
  return client;
}

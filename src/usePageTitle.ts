import { useEffect } from "react";

import { site } from "./data/site";

export default function usePageTitle(page?: string) {
  useEffect(() => {
    document.title = page ? `${page} | ${site.name}` : site.name;
  }, [page]);
}

import type { ReactNode } from "react";

import usePageTitle from "../usePageTitle";

export default function Page({ title, children }: { title: string; children: ReactNode }) {
  usePageTitle(title);

  return (
    <main className="mx-auto w-full max-w-[600px] px-5 pt-20 pb-36 sm:pt-28">
      <h1 className="text-4xl font-black sm:text-5xl">{title}</h1>
      {children}
    </main>
  );
}

export const linkClass =
  "underline decoration-2 underline-offset-4 transition-colors hover:text-accent";

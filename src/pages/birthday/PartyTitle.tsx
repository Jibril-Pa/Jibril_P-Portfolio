import type { ReactNode } from "react";

export default function PartyTitle({ children }: { children?: ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.14em] text-party-accent uppercase">Photo wall</p>
      <h1 className="mt-1.5 font-party text-[clamp(2.1rem,4vw,2.9rem)] leading-none font-medium">
        Ayesha's
        <em className="block font-normal text-party-rose">Birthday</em>
      </h1>
      {children}
    </div>
  );
}

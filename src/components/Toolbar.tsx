import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Briefcase, FileText, FolderGit2, House, type LucideIcon } from "lucide-react";

type Item = { to: string; label: string; icon: LucideIcon };

const items: Item[] = [
  { to: "/", label: "Home", icon: House },
  { to: "/experience", label: "Experience", icon: Briefcase },
  { to: "/projects", label: "Projects", icon: FolderGit2 },
  { to: "/resume", label: "Resume", icon: FileText },
];

const slot = 100 / items.length;

export default function Toolbar() {
  const { pathname } = useLocation();
  const [hovered, setHovered] = useState<number | null>(null);
  // The hover blob keeps its last slot while it fades out, and only slides when
  // moving between items, not when the pointer first comes in from outside
  const [hoverSlot, setHoverSlot] = useState(0);
  const [enteredFromOutside, setEnteredFromOutside] = useState(true);

  const active = items.findIndex((item) => item.to === pathname);
  const showHover = hovered !== null && hovered !== active;

  const hover = (i: number) => {
    setEnteredFromOutside(hovered === null);
    setHovered(i);
    setHoverSlot(i);
  };

  return (
    <nav
      aria-label="Pages"
      className="fixed bottom-5 left-1/2 z-50 h-14 w-[min(calc(100vw-1.5rem),30rem)] -translate-x-1/2 rounded-full border border-line bg-card p-1 shadow-lg shadow-black/30"
    >
      <div className="relative flex h-full" onMouseLeave={() => setHovered(null)}>
        <span
          aria-hidden
          className={`absolute inset-y-0 rounded-full bg-white/10 duration-300 ease-out ${
            enteredFromOutside ? "transition-opacity" : "transition-all"
          } ${showHover ? "opacity-100" : "opacity-0"}`}
          style={{ left: `${hoverSlot * slot}%`, width: `${slot}%` }}
        />
        <span
          aria-hidden
          className={`absolute inset-y-0 rounded-full bg-fg transition-all duration-500 ease-out ${
            active === -1 ? "opacity-0" : "opacity-100"
          }`}
          style={{ left: `${Math.max(active, 0) * slot}%`, width: `${slot}%` }}
        />

        {items.map(({ to, label, icon: Icon }, i) => {
          const selected = i === active;
          const labelShown = selected || i === hovered;
          return (
            <NavLink
              key={to}
              to={to}
              aria-label={label}
              onMouseEnter={() => hover(i)}
              className={`relative flex flex-1 items-center justify-center rounded-full transition-colors duration-300 focus-visible:outline-offset-0 ${
                selected ? "text-card" : "text-muted hover:text-fg"
              }`}
            >
              <Icon
                aria-hidden
                strokeWidth={2.25}
                className={`size-5 shrink-0 transition-transform duration-300 ${selected ? "scale-110" : ""}`}
              />
              {/* Four labels don't fit across a phone, so below sm the icons stand alone */}
              <span
                aria-hidden
                className={`hidden overflow-hidden text-sm font-semibold whitespace-nowrap transition-all duration-300 ease-out sm:block ${
                  labelShown ? "ml-2 max-w-24 opacity-100" : "max-w-0 opacity-0"
                }`}
              >
                {label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

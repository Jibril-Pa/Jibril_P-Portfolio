import { linkClass } from "../components/Page";
import { site } from "../data/site";
import usePageTitle from "../usePageTitle";

const links = [
  { href: site.github, label: "GitHub" },
  { href: site.linkedin, label: "LinkedIn" },
  { href: `mailto:${site.email}`, label: "Email" },
];

export default function Home() {
  usePageTitle();

  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[600px] flex-col justify-center px-5 pb-24">
      <h1 className="text-6xl font-black text-balance sm:text-7xl">{site.name}</h1>
      <p className="mt-5 font-mono text-lg font-bold">{site.tagline}</p>
      <ul className="mt-8 flex gap-6 font-mono font-bold">
        {links.map(({ href, label }) => (
          <li key={label}>
            <a
              href={href}
              className={linkClass}
              {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}

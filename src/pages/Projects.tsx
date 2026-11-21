import { ArrowUpRight } from "lucide-react";

import Page, { linkClass } from "../components/Page";
import { projects } from "../data/projects";

export default function Projects() {
  return (
    <Page title="Projects">
      <ul className="mt-12 space-y-12">
        {projects.map((project) => (
          <li key={project.title}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-lg font-bold">
                {project.repo ? (
                  <a href={project.repo} target="_blank" rel="noreferrer" className={`group ${linkClass}`}>
                    {project.title}
                    <ArrowUpRight
                      aria-hidden
                      className="ml-0.5 inline size-4 align-baseline transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                ) : (
                  project.title
                )}
              </h2>
              {project.year && (
                <span className="font-mono text-sm font-medium text-muted">{project.year}</span>
              )}
            </div>
            <p className="mt-3 leading-relaxed font-medium text-muted">{project.description}</p>
            <p className="mt-3 font-mono text-sm font-bold text-accent">{project.stack.join(" / ")}</p>
          </li>
        ))}
      </ul>
    </Page>
  );
}

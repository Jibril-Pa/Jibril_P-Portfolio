import Page from "../components/Page";
import { roles } from "../data/experience";

export default function Experience() {
  return (
    <Page title="Experience">
      <ol className="mt-12 space-y-12">
        {roles.map((role) => (
          <li key={`${role.org}-${role.title}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 className="text-lg font-bold">{role.title}</h2>
              <span className="font-mono text-sm font-medium text-muted">{role.period}</span>
            </div>
            <p className="mt-1 font-mono text-sm font-bold text-accent">{role.org}</p>
            <p className="mt-3 leading-relaxed font-medium text-muted">{role.summary}</p>
          </li>
        ))}
      </ol>
    </Page>
  );
}

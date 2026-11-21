import Page, { linkClass } from "../components/Page";
import { site } from "../data/site";

export default function Resume() {
  return (
    <Page title="Resume">
      <p className="mt-5 font-mono font-bold">
        <a href={site.resume} download="Jibril-Pascua-Resume.pdf" className={linkClass}>
          Download PDF
        </a>
      </p>
      {/* Wider than the text column so the page stays readable; phones just get the first page */}
      <iframe
        src={`${site.resume}#toolbar=0&view=FitH`}
        title={`${site.name}'s resume`}
        className="relative left-1/2 mt-10 block aspect-[8.5/11] w-[min(calc(100vw-2.5rem),52rem)] -translate-x-1/2 rounded-lg border border-line bg-white"
      />
    </Page>
  );
}

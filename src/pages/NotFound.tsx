import { Link } from "react-router-dom";

import Page, { linkClass } from "../components/Page";

export default function NotFound() {
  return (
    <Page title="Not found">
      <p className="mt-5 font-mono font-bold">
        Nothing lives here.{" "}
        <Link to="/" className={linkClass}>
          Go home
        </Link>
      </p>
    </Page>
  );
}

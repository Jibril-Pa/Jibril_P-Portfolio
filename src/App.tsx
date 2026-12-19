import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

import Toolbar from "./components/Toolbar";
import { PARTY_PATH } from "./pages/birthday/party";
import Experience from "./pages/Experience";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Projects from "./pages/Projects";
import Resume from "./pages/Resume";

// The photo wall is for guests at Ayesha's birthday, not portfolio visitors, so
// it loads separately (with its QR code library) and skips the toolbar
const PartyWall = lazy(() => import("./pages/birthday/Wall"));
const PartyUpload = lazy(() => import("./pages/birthday/Upload"));

export default function App() {
  const { pathname } = useLocation();
  const isParty = pathname.startsWith(PARTY_PATH);

  // A client-side route change keeps the old scroll position unless we reset it
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/experience" element={<Experience />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/resume" element={<Resume />} />
          <Route path={PARTY_PATH} element={<PartyWall />} />
          <Route path={`${PARTY_PATH}/upload`} element={<PartyUpload />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      {!isParty && <Toolbar />}
    </>
  );
}

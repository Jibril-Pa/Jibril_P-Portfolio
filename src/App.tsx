import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";

import Toolbar from "./components/Toolbar";
import Experience from "./pages/Experience";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Projects from "./pages/Projects";
import Resume from "./pages/Resume";

export default function App() {
  const { pathname } = useLocation();

  // A client-side route change keeps the old scroll position unless we reset it
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/experience" element={<Experience />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/resume" element={<Resume />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toolbar />
    </>
  );
}

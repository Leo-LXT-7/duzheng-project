import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import SiteLayout from "./layouts/SiteLayout";
import AboutPage from "./pages/AboutPage";
import HomePage from "./pages/HomePage";
import InsightsPage from "./pages/InsightsPage";
import LibraryPage from "./pages/LibraryPage";
import NotFoundPage from "./pages/NotFoundPage";
import PerspectiveDetailPage from "./pages/PerspectiveDetailPage";
import PerspectivesPage from "./pages/PerspectivesPage";
import ReadingPage from "./pages/ReadingPage";
import SearchPage from "./pages/SearchPage";
import TopicOverviewPage from "./pages/TopicOverviewPage";
import TopicSourcesPage from "./pages/TopicSourcesPage";
import TopicsPage from "./pages/TopicsPage";
import TopicShell from "./layouts/TopicShell";

function ScrollManager() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = decodeURIComponent(location.hash.slice(1));
      const timer = window.setTimeout(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        window.scrollTo({ top: 0, behavior: "auto" });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname, location.hash]);

  return null;
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/topics" element={<TopicsPage />} />
          <Route path="/topics/:topicId" element={<TopicShell />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<TopicOverviewPage />} />
            <Route path="reading" element={<ReadingPage />} />
            <Route path="reading/:chapterId" element={<ReadingPage />} />
            <Route path="perspectives" element={<PerspectivesPage />} />
            <Route
              path="perspectives/:perspectiveId"
              element={<PerspectiveDetailPage />}
            />
            <Route path="insights" element={<InsightsPage />} />
            <Route path="sources" element={<TopicSourcesPage />} />
          </Route>
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}

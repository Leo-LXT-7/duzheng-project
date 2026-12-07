import { lazy, Suspense, useEffect } from "react";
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
import ThoughtShell from "./layouts/ThoughtShell";

const ThoughtHomePage = lazy(
  () => import("./pages/thought/ThoughtHomePage"),
);
const ThoughtMapPage = lazy(() => import("./pages/thought/ThoughtMapPage"));
const ClassicsPage = lazy(() => import("./pages/thought/ClassicsPage"));
const ClassicDetailPage = lazy(
  () => import("./pages/thought/ClassicDetailPage"),
);
const EvolutionPage = lazy(() => import("./pages/thought/EvolutionPage"));
const CasesPage = lazy(() => import("./pages/thought/CasesPage"));
const CaseDetailPage = lazy(() => import("./pages/thought/CaseDetailPage"));
const ProblemsPage = lazy(() => import("./pages/thought/ProblemsPage"));
const ProblemDetailPage = lazy(
  () => import("./pages/thought/ProblemDetailPage"),
);
const CrossEraPage = lazy(() => import("./pages/thought/CrossEraPage"));
const CrossEraDetailPage = lazy(
  () => import("./pages/thought/CrossEraDetailPage"),
);
const ThoughtSourcesPage = lazy(
  () => import("./pages/thought/ThoughtSourcesPage"),
);

function ThoughtLoading() {
  return (
    <section className="page-section">
      <div className="container narrow">
        <p className="muted-text">正在加载思想研究内容…</p>
      </div>
    </section>
  );
}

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
          <Route
            path="/thought"
            element={
              <Suspense fallback={<ThoughtLoading />}>
                <ThoughtShell />
              </Suspense>
            }
          >
            <Route index element={<ThoughtHomePage />} />
            <Route path="map" element={<ThoughtMapPage />} />
            <Route path="classics" element={<ClassicsPage />} />
            <Route path="classics/:classicId" element={<ClassicDetailPage />} />
            <Route path="evolution" element={<EvolutionPage />} />
            <Route path="cases" element={<CasesPage />} />
            <Route path="cases/:caseId" element={<CaseDetailPage />} />
            <Route path="problems" element={<ProblemsPage />} />
            <Route path="problems/:problemId" element={<ProblemDetailPage />} />
            <Route path="cross-era" element={<CrossEraPage />} />
            <Route path="cross-era/:studyId" element={<CrossEraDetailPage />} />
            <Route path="sources" element={<ThoughtSourcesPage />} />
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

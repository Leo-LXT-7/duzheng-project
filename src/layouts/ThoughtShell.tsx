import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import Breadcrumbs from "../components/Breadcrumbs";
import { ArrowIcon, BookIcon } from "../components/Icons";
import MiniGraph from "../components/thought/MiniGraph";
import topicJson from "../../content/thought/deng/topic.json";
import type { ThoughtTopic } from "../lib/thoughtTypes";

const thoughtTopic = topicJson as unknown as ThoughtTopic;

const navItems = [
  { to: "/thought", label: "总览", end: true },
  ...thoughtTopic.modules.map((module) => ({
    to: `/thought/${module.path}`,
    label: module.title,
    end: false,
  })),
  { to: "/thought/sources", label: "资料索引", end: false },
];

export default function ThoughtShell() {
  const location = useLocation();
  const isHome =
    location.pathname === "/thought" || location.pathname === "/thought/";
  const currentModule = thoughtTopic.modules.find((module) =>
    location.pathname.startsWith(`/thought/${module.path}`),
  );
  const currentLabel = currentModule?.title ?? "资料索引";

  return (
    <>
      <section className={isHome ? "thought-hero" : "thought-hero is-compact"}>
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "首页", to: "/" },
              { label: "思想理论研究", to: "/thought" },
              { label: isHome ? thoughtTopic.title : currentLabel },
            ]}
          />

          <div className="thought-hero-grid">
            <div className="thought-hero-main">
              <span className="kicker">{thoughtTopic.kicker}</span>
              {isHome ? (
                <h1>{thoughtTopic.title}</h1>
              ) : (
                <p className="thought-hero-title">{thoughtTopic.title}</p>
              )}
              <p className="thought-subtitle">{thoughtTopic.subtitle}</p>
              {isHome && (
                <>
                  <p className="thought-lead">{thoughtTopic.lead}</p>
                  <p className="thought-description">
                    {thoughtTopic.description}
                  </p>
                  <div className="thought-hero-actions">
                    <Link to="/thought/map" className="button button-primary">
                      进入思想全景 <ArrowIcon size={15} />
                    </Link>
                    <Link to="/thought/classics" className="text-link">
                      从经典精读开始 <ArrowIcon size={14} />
                    </Link>
                  </div>
                </>
              )}
              {!isHome && (
                <p className="thought-hero-current">
                  <BookIcon size={15} />
                  当前模块：{currentLabel}
                </p>
              )}
            </div>

            {isHome ? (
              <aside className="thought-hero-aside" aria-label="思想图谱预览">
                <MiniGraph />
              </aside>
            ) : (
              <aside className="thought-hero-note">
                <span>研究原则</span>
                <p>{thoughtTopic.methodNote}</p>
              </aside>
            )}
          </div>

          {isHome && (
            <>
              <dl className="thought-stat-strip">
                {thoughtTopic.stats.map((stat) => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                    {stat.note && <em>{stat.note}</em>}
                  </div>
                ))}
              </dl>
              <p className="thought-disclaimer">{thoughtTopic.disclaimer}</p>
            </>
          )}
        </div>
      </section>

      <div className="thought-nav-wrap">
        <div className="container">
          <nav className="thought-nav" aria-label="思想研究模块">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  isActive ? "thought-nav-link is-active" : "thought-nav-link"
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      <Outlet />
    </>
  );
}

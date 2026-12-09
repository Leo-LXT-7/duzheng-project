import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { CloseIcon, MenuIcon, SearchIcon } from "./Icons";

const navItems = [
  { to: "/", label: "首页", end: true },
  { to: "/topics", label: "专题库" },
  { to: "/thought", label: "思想研究" },
  { to: "/library", label: "政策资料库" },
  { to: "/about", label: "关于读政" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        navigate("/search");
        return;
      }
      if (!isTyping && event.key === "/") {
        event.preventDefault();
        navigate("/search");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [navigate]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand" aria-label="读政首页">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-mark-line" />
            <span className="brand-mark-dot" />
          </span>
          <span className="brand-copy">
            <span className="brand-name">读政</span>
            <span className="brand-sub">读懂政策，洞察变化</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="主导航">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? "nav-link is-active" : "nav-link"
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-tools">
          <Link to="/search" className="search-trigger" aria-label="政策专题搜索">
            <SearchIcon size={15} />
            <span>政策搜索</span>
            <kbd>/</kbd>
          </Link>
          <button
            type="button"
            className="mobile-menu-button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? "关闭导航" : "打开导航"}
            onClick={() => setMobileOpen((value) => !value)}
          >
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={mobileOpen ? "mobile-panel is-open" : "mobile-panel"}
      >
        <nav aria-label="移动端导航">
          {navItems.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                isActive ? "mobile-nav-link is-active" : "mobile-nav-link"
              }
            >
              <span className="mobile-nav-index">0{index + 1}</span>
              {item.label}
            </NavLink>
          ))}
          <Link to="/search" className="mobile-nav-link">
            <span className="mobile-nav-index">
              {String(navItems.length + 1).padStart(2, "0")}
            </span>
            政策专题搜索
          </Link>
        </nav>
      </div>
    </header>
  );
}

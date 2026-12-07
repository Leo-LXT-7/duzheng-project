import { Link } from "react-router-dom";
import { ArrowIcon, ExternalIcon } from "../Icons";
import type { ThoughtSystem } from "../../lib/thoughtTypes";

export default function SystemGrid({ systems }: { systems: ThoughtSystem[] }) {
  return (
    <>
      <div className="thought-system-grid">
        {systems.map((system, index) => {
          const isPublished = system.status === "published";
          return (
            <article
              key={system.id}
              className={`thought-system-card is-${system.status}`}
              aria-labelledby={`thought-system-${system.id}`}
            >
              <figure className="thought-system-portrait">
                <span className="thought-system-portrait-frame">
                  <img
                    src={system.portrait.src}
                    alt={system.portrait.alt}
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: system.portrait.position }}
                  />
                </span>
                <figcaption>{system.portrait.caption}</figcaption>
              </figure>

              <div className="thought-system-body">
                <div className="thought-system-topline">
                  <span className="thought-system-index">
                    {String(index + 1).padStart(2, "0")} / 03
                  </span>
                  <span
                    className={`thought-system-status is-${system.status}`}
                    aria-label={`研究状态：${system.statusLabel}`}
                  >
                    <i aria-hidden="true" />
                    {system.statusLabel}
                  </span>
                </div>

                <h3 id={`thought-system-${system.id}`}>
                  {system.shortTitle}
                </h3>
                <p className="thought-system-period">{system.period}</p>
                <p className="thought-system-summary">{system.summary}</p>

                {isPublished ? (
                  <div className="thought-system-current">
                    {system.highlights && (
                      <>
                        <span className="thought-system-plan-label">
                          当前内容
                        </span>
                        <ul className="thought-system-current-list">
                          {system.highlights.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      </>
                    )}
                    <Link
                      to={system.href ?? "/thought/map"}
                      className="thought-system-link"
                    >
                      进入当前专题 <ArrowIcon size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="thought-system-plan">
                    <span className="thought-system-plan-label">拟研究</span>
                    <ul>
                      {system.questions?.map((question) => (
                        <li key={question}>{question}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {system.note && (
                  <p className="thought-system-note">{system.note}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="thought-portrait-credits" aria-label="人物肖像来源与授权">
        <span className="thought-label">图片来源 / IMAGE CREDITS</span>
        <ul>
          {systems.map((system) => (
            <li key={system.id}>
              <strong>{system.shortTitle}</strong>
              <span>{system.portrait.credit}</span>
              <a
                href={system.portrait.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Wikimedia Commons <ExternalIcon size={11} />
              </a>
              <a
                href={system.portrait.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {system.portrait.license}
              </a>
            </li>
          ))}
        </ul>
        <p>
          肖像仅用于人物识别与本专题说明。页面使用人物居中的 1:1 构图裁切并作加载压缩，未改变人物形象，
          也不表示人物或相关机构对本平台的认可。
        </p>
      </div>
    </>
  );
}

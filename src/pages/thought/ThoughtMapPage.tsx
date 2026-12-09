import { useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import ConceptGraph, {
  relationColors,
  relationKeys,
} from "../../components/thought/ConceptGraph";
import { SourceList } from "../../components/thought/SourceRefs";
import {
  caseStudies,
  classicStudies,
  conceptNodes,
  conceptRelations,
} from "../../lib/thoughtContent";
import type { ConceptRelationType } from "../../lib/thoughtTypes";

type Filter = ConceptRelationType | "all";

export default function ThoughtMapPage() {
  const [activeNodeId, setActiveNodeId] = useState<string | null>("emancipate");
  const [activeRelationId, setActiveRelationId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  const activeNode = conceptNodes.find((node) => node.id === activeNodeId);
  const activeRelation = conceptRelations.find(
    (relation) => relation.id === activeRelationId,
  );
  const visibleRelations =
    filter === "all"
      ? conceptRelations
      : conceptRelations.filter((relation) => relation.type === filter);
  const relationFrom = activeRelation
    ? conceptNodes.find((node) => node.id === activeRelation.from)
    : null;
  const relationTo = activeRelation
    ? conceptNodes.find((node) => node.id === activeRelation.to)
    : null;

  function selectNode(nodeId: string) {
    setActiveNodeId(nodeId);
    setActiveRelationId(null);
  }

  function selectRelation(relationId: string) {
    setActiveRelationId(relationId);
    setActiveNodeId(null);
  }

  return (
    <>
      <PageTitle title="思想全景｜邓小平理论研究" />
      <section className="page-section thought-map-page">
        <div className="container">
          <SectionHeading
            kicker="思想全景 / CONCEPT MAP"
            title="概念不是孤立的，关系才是思想的结构"
            description="点击节点查看概念释义、关联原文、历史案例与适用边界；点击连线查看关系类型、解释与证据。图谱是读政的研究框架，不是官方理论体系分类。"
          />

          <div className="thought-map-toolbar">
            <div className="thought-map-filters" role="group" aria-label="关系类型筛选">
              <button
                type="button"
                className={filter === "all" ? "is-active" : ""}
                onClick={() => setFilter("all")}
              >
                全部关系
              </button>
              {relationKeys.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={filter === type ? "is-active" : ""}
                  onClick={() => setFilter(type)}
                  style={{
                    borderColor:
                      filter === type ? relationColors[type] : undefined,
                  }}
                >
                  <span
                    className="thought-legend-dot"
                    style={{ background: relationColors[type] }}
                    aria-hidden="true"
                  />
                  {type}
                </button>
              ))}
            </div>
            <p className="thought-map-hint">
              {filter === "all"
                ? `当前显示：全部关系｜${conceptNodes.length} 个节点，${conceptRelations.length} 条关系`
                : `当前显示：${filter}关系｜${conceptNodes.length} 个节点，当前 ${visibleRelations.length} 条关系（全部 ${conceptRelations.length} 条）`}
            </p>
          </div>

          <div className="thought-map-layout">
            <div className="thought-map-canvas">
              <ConceptGraph
                nodes={conceptNodes}
                relations={conceptRelations}
                activeNodeId={activeNodeId}
                activeRelationId={activeRelationId}
                filter={filter}
                onSelectNode={selectNode}
                onSelectRelation={selectRelation}
              />
            </div>

            <aside className="thought-map-panel" aria-live="polite">
              {activeNode && (
                <>
                  <span className="thought-map-panel-kicker">
                    {activeNode.group}
                  </span>
                  <h2>{activeNode.label}</h2>
                  <p className="thought-map-definition">
                    {activeNode.definition}
                  </p>
                  <div className="thought-map-question">
                    <span>核心问题</span>
                    <p>{activeNode.question}</p>
                  </div>
                  {activeNode.classicIds.length > 0 && (
                    <div className="thought-map-block">
                      <h3>关联经典精读</h3>
                      <div className="thought-map-links">
                        {activeNode.classicIds.map((id) => {
                          const classic = classicStudies.find(
                            (item) => item.id === id,
                          );
                          return classic ? (
                            <Link
                              key={id}
                              to={`/thought/classics/${id}`}
                              className="thought-map-link"
                            >
                              {classic.title}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                  {activeNode.caseIds.length > 0 && (
                    <div className="thought-map-block">
                      <h3>关联历史案例</h3>
                      <div className="thought-map-links">
                        {activeNode.caseIds.map((id) => {
                          const study = caseStudies.find(
                            (item) => item.id === id,
                          );
                          return study ? (
                            <Link
                              key={id}
                              to={`/thought/cases/${id}`}
                              className="thought-map-link"
                            >
                              {study.title}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                  <SourceList sourceIds={activeNode.sourceIds} label="原文与研究依据" />
                  <div className="thought-map-boundary">
                    <span>适用边界</span>
                    <p>{activeNode.boundary}</p>
                  </div>
                </>
              )}

              {activeRelation && (
                <>
                  <span
                    className="thought-map-panel-kicker"
                    style={{ color: relationColors[activeRelation.type] }}
                  >
                    {activeRelation.type}
                  </span>
                  <h2>{activeRelation.title}</h2>
                  <p className="thought-map-relation-path">
                    {relationFrom?.label}
                    <span aria-hidden="true">→</span>
                    {relationTo?.label}
                  </p>
                  <p className="thought-map-definition">
                    {activeRelation.explanation}
                  </p>
                  {activeRelation.classicIds.length > 0 && (
                    <div className="thought-map-block">
                      <h3>关联经典精读</h3>
                      <div className="thought-map-links">
                        {activeRelation.classicIds.map((id) => {
                          const classic = classicStudies.find(
                            (item) => item.id === id,
                          );
                          return classic ? (
                            <Link
                              key={id}
                              to={`/thought/classics/${id}`}
                              className="thought-map-link"
                            >
                              {classic.title}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                  {activeRelation.caseIds.length > 0 && (
                    <div className="thought-map-block">
                      <h3>关联历史案例</h3>
                      <div className="thought-map-links">
                        {activeRelation.caseIds.map((id) => {
                          const study = caseStudies.find(
                            (item) => item.id === id,
                          );
                          return study ? (
                            <Link
                              key={id}
                              to={`/thought/cases/${id}`}
                              className="thought-map-link"
                            >
                              {study.title}
                            </Link>
                          ) : null;
                        })}
                      </div>
                    </div>
                  )}
                  <SourceList
                    sourceIds={activeRelation.sourceIds}
                    label="关系依据"
                  />
                  <div className="thought-map-boundary">
                    <span>适用边界</span>
                    <p>{activeRelation.boundary}</p>
                  </div>
                </>
              )}

              {!activeNode && !activeRelation && (
                <>
                  <span className="thought-map-panel-kicker">使用说明</span>
                  <h2>从任意节点开始</h2>
                  <p className="thought-map-definition">
                    点击左侧节点或连线，查看概念释义、关系解释、关联原文与历史案例。
                    连线上的编号对应下方的「关系索引」，也可以使用上方的关系类型筛选，
                    观察某一类关系如何贯穿整个图谱。
                  </p>
                  <div className="thought-map-boundary">
                    <span>阅读提示</span>
                    <p>
                      图谱中的关系是读政研究框架，不是官方理论体系分类；
                      每条关系都附有原文或研究依据。
                    </p>
                  </div>
                </>
              )}
            </aside>
          </div>

          <section className="thought-map-index" aria-labelledby="map-index-title">
            <div className="thought-map-index-head">
              <span className="thought-label">关系索引 / RELATIONS</span>
              <h2 id="map-index-title">每条线，都有一条可核对的依据</h2>
              <p>
                编号与图中连线一一对应。点击任一条目，查看这条关系为什么成立、
                依据哪些原文，以及在什么条件下需要保留。
              </p>
            </div>
            <ol className="thought-map-index-list">
              {conceptRelations.map((relation, index) => {
                const from = conceptNodes.find(
                  (node) => node.id === relation.from,
                );
                const to = conceptNodes.find((node) => node.id === relation.to);
                return (
                  <li key={relation.id}>
                    <button
                      type="button"
                      className={
                        relation.id === activeRelationId ? "is-active" : undefined
                      }
                      onClick={() => selectRelation(relation.id)}
                    >
                      <span className="thought-map-index-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className="thought-map-index-type"
                        style={{ color: relationColors[relation.type] }}
                      >
                        <i
                          style={{ background: relationColors[relation.type] }}
                          aria-hidden="true"
                        />
                        {relation.type}
                      </span>
                      <span className="thought-map-index-path">
                        {from?.label} → {to?.label}
                      </span>
                      <span className="thought-map-index-title">
                        {relation.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="thought-map-mobile">
            <h2>移动端阅读：按节点浏览</h2>
            <p>
              复杂图谱在手机上会改为列表。点击任意概念，查看释义、关联原文与边界。
            </p>
            <div className="thought-map-mobile-list">
              {conceptNodes.map((node) => (
                <details key={node.id} className="thought-mobile-node">
                  <summary>
                    <span>{node.group}</span>
                    <strong>{node.label}</strong>
                    <em>{node.question}</em>
                  </summary>
                  <div className="thought-mobile-node-body">
                    <p>{node.definition}</p>
                    <SourceList sourceIds={node.sourceIds} label="依据" />
                    <p className="thought-mobile-boundary">
                      <strong>边界：</strong>
                      {node.boundary}
                    </p>
                  </div>
                </details>
              ))}
            </div>
            <h3>关系列表</h3>
            <ul className="thought-mobile-relations">
              {visibleRelations.map((relation) => (
                <li key={relation.id}>
                  <span style={{ color: relationColors[relation.type] }}>
                    {relation.type}
                  </span>
                  <strong>{relation.title}</strong>
                  <p>{relation.explanation}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon } from "../../components/Icons";
import QuoteBlock from "../../components/thought/QuoteBlock";
import EvidenceChain from "../../components/thought/EvidenceChain";
import { SourceList, ClassicLink } from "../../components/thought/SourceRefs";
import { evolutionTracks, getClassic } from "../../lib/thoughtContent";

export default function EvolutionPage() {
  const [activeTrackId, setActiveTrackId] = useState(evolutionTracks[0].id);
  const activeTrack =
    evolutionTracks.find((track) => track.id === activeTrackId) ??
    evolutionTracks[0];
  const [activeNodeId, setActiveNodeId] = useState(activeTrack.nodes[0].id);
  const activeNode =
    activeTrack.nodes.find((node) => node.id === activeNodeId) ??
    activeTrack.nodes[0];

  function selectTrack(trackId: string) {
    const track = evolutionTracks.find((item) => item.id === trackId);
    if (!track) return;
    setActiveTrackId(trackId);
    setActiveNodeId(track.nodes[0].id);
  }

  return (
    <>
      <PageTitle title="思想演化｜邓小平理论研究" />
      <section className="page-section thought-evolution-page">
        <div className="container">
          <SectionHeading
            kicker="思想演化 / EVOLUTION"
            title="一个概念，如何随现实问题而改变？"
            description="时间轴不是政策大事记，而是关键表述、现实问题与实践背景的变化。选择一条主题，点击节点查看当时的判断与后来的调整。"
          />

          <div className="thought-evolution-tabs" role="tablist" aria-label="演化主题">
            {evolutionTracks.map((track) => (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={track.id === activeTrackId}
                className={track.id === activeTrackId ? "is-active" : ""}
                onClick={() => selectTrack(track.id)}
              >
                <span>{track.title}</span>
                <em>{track.nodes.length} 个节点</em>
              </button>
            ))}
          </div>

          <div className="thought-evolution-intro">
            <div>
              <span className="thought-label">{activeTrack.title}</span>
              <h2>{activeTrack.question}</h2>
              <p>{activeTrack.summary}</p>
            </div>
            <p className="thought-evolution-caveat">{activeTrack.caveat}</p>
          </div>

          <div className="thought-timeline" role="tabpanel" aria-label={activeTrack.title}>
            <div className="thought-timeline-line" aria-hidden="true" />
            {activeTrack.nodes.map((node) => (
              <button
                key={node.id}
                type="button"
                className={
                  node.id === activeNodeId
                    ? "thought-timeline-node is-active"
                    : "thought-timeline-node"
                }
                onClick={() => setActiveNodeId(node.id)}
              >
                <span className="thought-timeline-year">{node.year}</span>
                <span className="thought-timeline-dot" aria-hidden="true" />
                <strong>{node.title}</strong>
                <em>{node.date}</em>
              </button>
            ))}
          </div>

          <article className="thought-timeline-detail">
            <header>
              <span className="thought-label">
                {activeNode.date}｜{activeNode.year}
              </span>
              <h2>{activeNode.title}</h2>
            </header>
            <div className="thought-timeline-detail-grid">
              <div>
                <h3>当时的现实问题</h3>
                <p>{activeNode.problem}</p>
                <h3>关键表述</h3>
                <p>{activeNode.text}</p>
                {activeNode.quote && <QuoteBlock quote={activeNode.quote} />}
              </div>
              <dl>
                <div>
                  <dt>与此前认识的区别</dt>
                  <dd>{activeNode.change}</dd>
                </div>
                <div>
                  <dt>实践背景</dt>
                  <dd>{activeNode.practice}</dd>
                </div>
                <div>
                  <dt>历史意义</dt>
                  <dd>{activeNode.significance}</dd>
                </div>
              </dl>
            </div>
            <div className="thought-timeline-detail-foot">
              <SourceList
                sourceIds={activeNode.quote ? [activeNode.quote.sourceId] : []}
                label="节点依据"
              />
              <div className="thought-timeline-links">
                {activeNode.classicIds.map((id) => {
                  const classic = getClassic(id);
                  return classic ? (
                    <ClassicLink key={id} classicId={id}>
                      精读：{classic.title}
                    </ClassicLink>
                  ) : null;
                })}
                <Link to="/thought/cross-era" className="thought-entity-link">
                  跨时代对照 <ArrowIcon size={12} />
                </Link>
              </div>
            </div>
          </article>

          <div className="thought-evolution-evidence">
            <EvidenceChain
              stages={activeTrack.evidence}
              title={`${activeTrack.title} · 思想证据链`}
              intro="从历史问题到适用边界：这条演化线中的关键判断如何被文献与实践支撑。"
            />
          </div>

          <div className="thought-evolution-foot">
            <p>
              时间轴节点按关键文本与正式文献组织，不追求覆盖全部历史事件。
              同一概念在不同阶段的含义可能变化，阅读时应结合当时的现实问题，而不是用今天的定义回溯。
            </p>
            <Link to="/thought/cases" className="text-link">
              进入决策复盘 <ArrowIcon size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

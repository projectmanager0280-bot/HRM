export default function PageInsightsFutureOfEnterpriseTechnology() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/article-future-of-enterprise-technology.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/insights/"} className={""}>{"Insights"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"The Future of Enterprise Technology: Composable, Resilient, and Human-Centric"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"ENTERPRISE STRATEGY / 5 MIN READ"}
          </p>
          <h1>{"The Future of Enterprise Technology: Composable, Resilient, and Human-Centric"}</h1>
          <p className={"lede"}>{"How modern enterprises are moving away from rigid monoliths toward modular architectures that adapt to change."}</p>
          <div className={"actions"}>
            <a className={"button ghost"} href={"/insights/"}>{"Back to insights"}</a>
          </div>
        </div>
      </section>
      <section className={"section reading-section"}>
        <div className={"wrap layout-index"}>
          <aside>
            <nav className={"page-index"} aria-label={"On this page"}>
              <a href={"#article-part-1"} className={""}>{"From Monoliths to Composable Systems"}</a>
              <a href={"#article-part-2"} className={""}>{"Resilience as a Design Principle"}</a>
            </nav>
          </aside>
          <article className={"prose article-reading"}>
            <section className={"article-part"} id={"article-part-1"}>
              <h2>{"From Monoliths to Composable Systems"}</h2>
              <p>{"Enterprise technology is shifting from large, tightly coupled platforms to modular, API-first ecosystems. Composable architectures allow organizations to evolve individual capabilities without disrupting the entire business."}</p>
              <p>{"By separating core domain services from presentation layers, teams can iterate faster on customer experiences while maintaining stability in underlying operations."}</p>
            </section>
            <section className={"article-part"} id={"article-part-2"}>
              <h2>{"Resilience as a Design Principle"}</h2>
              <p>{"Modern digital operations demand high availability and predictable recovery. Designing for resilience means building observability, automated failover, and clear service boundaries from day one."}</p>
            </section>
          </article>
        </div>
      </section>
      <section className={"section lavender related-section"}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"eyebrow"}>
              <i></i>
              {"KEEP READING"}
            </p>
            <h2>{"Related insights"}</h2>
          </header>
          <div className={"grid related-grid"}>
            <a className={"card article theme-1 article-text"} href={"/insights/modern-software-engineering/"} data-article-category={"Software Engineering"}>
              <div className={"article-body"}>
                <div className={"meta"}>
                  {"Software Engineering "}
                  <b>{"·"}</b>
                  {" 6 min read"}
                </div>
                <h3>{"Modern Software Engineering: Balancing Velocity with Long-Term Maintainability"}</h3>
                <p>{"Why clean architecture, automated quality gates, and developer experience are the true drivers of sustainable delivery speed."}</p>
                <span className={"card-more"}>{"Read article"}</span>
              </div>
            </a>
            <a className={"card article theme-0 article-text"} href={"/insights/cloud-modernization/"} data-article-category={"Cloud & DevOps"}>
              <div className={"article-body"}>
                <div className={"meta"}>
                  {"Cloud & DevOps "}
                  <b>{"·"}</b>
                  {" 4 min read"}
                </div>
                <h3>{"Cloud Modernization: Designing Infrastructure for Reliability and Cost Clarity"}</h3>
                <p>{"How Infrastructure-as-Code and thoughtful workload placement help enterprises avoid cloud sprawl."}</p>
                <span className={"card-more"}>{"Read article"}</span>
              </div>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

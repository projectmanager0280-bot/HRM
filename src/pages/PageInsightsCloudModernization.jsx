export default function PageInsightsCloudModernization() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/article-cloud-modernization.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/insights/"} className={""}>{"Insights"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Cloud Modernization: Designing Infrastructure for Reliability and Cost Clarity"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"CLOUD & DEVOPS / 4 MIN READ"}
          </p>
          <h1>{"Cloud Modernization: Designing Infrastructure for Reliability and Cost Clarity"}</h1>
          <p className={"lede"}>{"How Infrastructure-as-Code and thoughtful workload placement help enterprises avoid cloud sprawl."}</p>
          <div className={"actions"}>
            <a className={"button ghost"} href={"/insights/"}>{"Back to insights"}</a>
          </div>
        </div>
      </section>
      <section className={"section reading-section"}>
        <div className={"wrap layout-index"}>
          <aside>
            <nav className={"page-index"} aria-label={"On this page"}>
              <a href={"#article-part-1"} className={""}>{"Repeatable Infrastructure"}</a>
              <a href={"#article-part-2"} className={""}>{"Observability and Cost Governance"}</a>
            </nav>
          </aside>
          <article className={"prose article-reading"}>
            <section className={"article-part"} id={"article-part-1"}>
              <h2>{"Repeatable Infrastructure"}</h2>
              <p>{"Managing cloud environments through Infrastructure-as-Code eliminates configuration drift and makes environments reproducible across development, staging, and production."}</p>
            </section>
            <section className={"article-part"} id={"article-part-2"}>
              <h2>{"Observability and Cost Governance"}</h2>
              <p>{"Pairing application telemetry with resource tagging gives engineering and finance teams shared visibility into performance and spend."}</p>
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
            <a className={"card article theme-2 article-text"} href={"/insights/ai-driven-business-transformation/"} data-article-category={"AI & Automation"}>
              <div className={"article-body"}>
                <div className={"meta"}>
                  {"AI & Automation "}
                  <b>{"·"}</b>
                  {" 5 min read"}
                </div>
                <h3>{"AI-Driven Business Transformation: Moving from Experimentation to Governed Value"}</h3>
                <p>{"A practical framework for identifying high-impact AI use cases while maintaining data security and human oversight."}</p>
                <span className={"card-more"}>{"Read article"}</span>
              </div>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

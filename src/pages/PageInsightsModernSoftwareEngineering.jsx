export default function PageInsightsModernSoftwareEngineering() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/article-modern-software-engineering.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/insights/"} className={""}>{"Insights"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Modern Software Engineering: Balancing Velocity with Long-Term Maintainability"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SOFTWARE ENGINEERING / 6 MIN READ"}
          </p>
          <h1>{"Modern Software Engineering: Balancing Velocity with Long-Term Maintainability"}</h1>
          <p className={"lede"}>{"Why clean architecture, automated quality gates, and developer experience are the true drivers of sustainable delivery speed."}</p>
          <div className={"actions"}>
            <a className={"button ghost"} href={"/insights/"}>{"Back to insights"}</a>
          </div>
        </div>
      </section>
      <section className={"section reading-section"}>
        <div className={"wrap layout-index"}>
          <aside>
            <nav className={"page-index"} aria-label={"On this page"}>
              <a href={"#article-part-1"} className={""}>{"Speed Without Shortcuts"}</a>
              <a href={"#article-part-2"} className={""}>{"Quality Embedded in the Pipeline"}</a>
            </nav>
          </aside>
          <article className={"prose article-reading"}>
            <section className={"article-part"} id={"article-part-1"}>
              <h2>{"Speed Without Shortcuts"}</h2>
              <p>{"True engineering velocity is measured over quarters and years, not just the first sprint. Teams that invest in clear module boundaries, strong typing, and automated testing ship more consistently over time."}</p>
            </section>
            <section className={"article-part"} id={"article-part-2"}>
              <h2>{"Quality Embedded in the Pipeline"}</h2>
              <p>{"Integrating unit, integration, and end-to-end checks into CI/CD pipelines catches regressions early—when they are least expensive to fix."}</p>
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
            <a className={"card article theme-0 article-text"} href={"/insights/future-of-enterprise-technology/"} data-article-category={"Enterprise Strategy"}>
              <div className={"article-body"}>
                <div className={"meta"}>
                  {"Enterprise Strategy "}
                  <b>{"·"}</b>
                  {" 5 min read"}
                </div>
                <h3>{"The Future of Enterprise Technology: Composable, Resilient, and Human-Centric"}</h3>
                <p>{"How modern enterprises are moving away from rigid monoliths toward modular architectures that adapt to change."}</p>
                <span className={"card-more"}>{"Read article"}</span>
              </div>
            </a>
            <a className={"card article theme-1 article-text"} href={"/insights/building-scalable-digital-products/"} data-article-category={"Product Engineering"}>
              <div className={"article-body"}>
                <div className={"meta"}>
                  {"Product Engineering "}
                  <b>{"·"}</b>
                  {" 5 min read"}
                </div>
                <h3>{"Building Scalable Digital Products: Architecture Decisions That Matter Early"}</h3>
                <p>{"Key patterns in data modeling, API design, and frontend performance that prepare digital products for growth."}</p>
                <span className={"card-more"}>{"Read article"}</span>
              </div>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

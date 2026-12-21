export default function PageInsightsBuildingScalableDigitalProducts() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/article-building-scalable-digital-products.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/insights/"} className={""}>{"Insights"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Building Scalable Digital Products: Architecture Decisions That Matter Early"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"PRODUCT ENGINEERING / 5 MIN READ"}
          </p>
          <h1>{"Building Scalable Digital Products: Architecture Decisions That Matter Early"}</h1>
          <p className={"lede"}>{"Key patterns in data modeling, API design, and frontend performance that prepare digital products for growth."}</p>
          <div className={"actions"}>
            <a className={"button ghost"} href={"/insights/"}>{"Back to insights"}</a>
          </div>
        </div>
      </section>
      <section className={"section reading-section"}>
        <div className={"wrap layout-index"}>
          <aside>
            <nav className={"page-index"} aria-label={"On this page"}>
              <a href={"#article-part-1"} className={""}>{"Design for Clarity First"}</a>
              <a href={"#article-part-2"} className={""}>{"Performance as a Feature"}</a>
            </nav>
          </aside>
          <article className={"prose article-reading"}>
            <section className={"article-part"} id={"article-part-1"}>
              <h2>{"Design for Clarity First"}</h2>
              <p>{"Over-engineering early can slow teams down, while under-engineering creates painful rewrites. The right balance is clean, modular code with well-defined interfaces."}</p>
            </section>
            <section className={"article-part"} id={"article-part-2"}>
              <h2>{"Performance as a Feature"}</h2>
              <p>{"Fast, accessible interfaces and efficient database queries directly influence user trust and adoption."}</p>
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
          </div>
        </div>
      </section>
    </>
  );
}

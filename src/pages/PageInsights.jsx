export default function PageInsights() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/site-insights.webp)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Insights"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"INSIGHTS"}
          </p>
          <h1>{"Ideas for what comes next."}</h1>
          <p className={"lede"}>{"Practical perspectives on software architecture, cloud modernization, quality, and responsible AI."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"#insight-library"}>{"Browse the library"}</a>
          </div>
        </div>
      </section>
      <section className={"feature-detail section"}>
        <div className={"wrap"}>
          <div className={"feature-detail-copy"}>
            <p className={"section-tag"}>{"FEATURED INSIGHT"}</p>
            <h2>{"The Future of Enterprise Technology: Composable, Resilient, and Human-Centric"}</h2>
            <p>{"How modern enterprises are moving away from rigid monoliths toward modular architectures that adapt to change."}</p>
            <div className={"actions"}>
              <a href={"/insights/future-of-enterprise-technology/"} className={"button outline"}>{"Read the featured article"}</a>
            </div>
          </div>
          <img src={"/zulu-assets/featured-blueprint.svg"} width={"887"} height={"443"} alt={""} loading={"lazy"} className={"detail-photo"} />
        </div>
      </section>
      <div id={"insight-library"} data-insight-library="">
        <section className={"section lavender"}>
          <div className={"wrap"}>
            <header className={"section-head"}>
              <p className={"eyebrow"}>
                <i></i>
                {"PERSPECTIVES"}
              </p>
              <h2>{"The insights library"}</h2>
              <p>{"Filter by topic or browse all articles."}</p>
            </header>
            <div className={"filter-controls"} role={"group"} aria-label={"Filter insights"}>
              <button type={"button"} data-insight-filter={"All"} aria-pressed={"true"}>{"All"}</button>
              <button type={"button"} data-insight-filter={"Enterprise Strategy"} aria-pressed={"false"}>{"Enterprise Strategy"}</button>
              <button type={"button"} data-insight-filter={"Software Engineering"} aria-pressed={"false"}>{"Software Engineering"}</button>
              <button type={"button"} data-insight-filter={"AI & Automation"} aria-pressed={"false"}>{"AI & Automation"}</button>
              <button type={"button"} data-insight-filter={"Cloud & DevOps"} aria-pressed={"false"}>{"Cloud & DevOps"}</button>
              <button type={"button"} data-insight-filter={"Product Engineering"} aria-pressed={"false"}>{"Product Engineering"}</button>
            </div>
            <p className={"results"} aria-live={"polite"} data-insight-count="">{"5 articles"}</p>
            <div className={"grid "}>
              <a className={"card article theme-0"} href={"/insights/future-of-enterprise-technology/"} data-article-category={"Enterprise Strategy"}>
                <div className={"article-visual"}>
                  <img src={"/zulu-assets/insight-architecture.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
                </div>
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
              <a className={"card article theme-1"} href={"/insights/modern-software-engineering/"} data-article-category={"Software Engineering"}>
                <div className={"article-visual"}>
                  <img src={"/zulu-assets/insight-engineering.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
                </div>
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
              <a className={"card article theme-2"} href={"/insights/ai-driven-business-transformation/"} data-article-category={"AI & Automation"}>
                <div className={"article-visual"}>
                  <img src={"/zulu-assets/insight-ai.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
                </div>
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
              <a className={"card article theme-0"} href={"/insights/cloud-modernization/"} data-article-category={"Cloud & DevOps"}>
                <div className={"article-visual"}>
                  <img src={"/zulu-assets/insight-cloud.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
                </div>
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
              <a className={"card article theme-1"} href={"/insights/building-scalable-digital-products/"} data-article-category={"Product Engineering"}>
                <div className={"article-visual"}>
                  <img src={"/zulu-assets/insight-product.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
                </div>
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
      </div>
      <section className={"final-cta"}>
        <div className={"wrap"}>
          <div>
            <p className={"eyebrow"}>
              <i></i>
              {" WORK WITH ZULU"}
            </p>
            <h2>{"What are you building next?"}</h2>
            <p>{"Tell us what you’re working on and where you could use a hand."}</p>
          </div>
          <a className={"button primary"} href={"/contact/"}>{"Start a conversation"}</a>
        </div>
      </section>
    </>
  );
}

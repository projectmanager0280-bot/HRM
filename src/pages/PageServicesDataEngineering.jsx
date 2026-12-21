export default function PageServicesDataEngineering() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/service-data-engineering.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Data Engineering & Analytics"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / SCALE"}
          </p>
          <h1>{"Data Engineering & Analytics"}</h1>
          <p className={"lede"}>{"Transforming fragmented data into governed, actionable intelligence."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=data-engineering"}>{"Discuss this service"}</a>
            <a className={"button ghost"} href={"#capabilities"}>{"Explore capabilities"}</a>
          </div>
        </div>
      </section>
      <section className={"section service-story"} id={"overview"}>
        <div className={"wrap layout-index"}>
          <aside>
            <nav className={"page-index"} aria-label={"On this page"}>
              <a href={"#overview"} className={""}>{"Overview"}</a>
              <a href={"#capabilities"} className={""}>{"Capabilities"}</a>
              <a href={"#delivery"} className={""}>{"Delivery"}</a>
              <a href={"#technologies"} className={""}>{"Technologies"}</a>
            </nav>
          </aside>
          <article className={"prose"}>
            <p className={"section-tag"}>{"SERVICE OVERVIEW"}</p>
            <h2>{"What this service covers"}</h2>
            <p>{"Accurate, timely data is essential for modern decision-making. We design and build data pipelines, warehouses, and analytics platforms that unify disparate sources into a single, trustworthy foundation."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Data trapped in siloed operational databases and legacy systems."}</li>
                  <li>{"Slow, fragile reporting pipelines that delay executive insights."}</li>
                  <li>{"Inconsistent data quality and lack of governance."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Trusted, consistent data across business functions"}</li>
                  <li>{"Faster access to operational and strategic insights"}</li>
                  <li>{"A clean data foundation ready for advanced analytics and AI"}</li>
                </ul>
              </div>
            </div>
          </article>
        </div>
      </section>
      <section className={"section capability-detail"} id={"capabilities"}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"section-tag"}>{"CAPABILITIES"}</p>
            <h2>{"What we can help with"}</h2>
          </header>
          <div className={"capability-grid"}>
            <div>
              <h3>{"Data Pipeline & ETL/ELT Engineering"}</h3>
            </div>
            <div>
              <h3>{"Cloud Data Warehousing"}</h3>
            </div>
            <div>
              <h3>{"Business Intelligence & Reporting"}</h3>
            </div>
            <div>
              <h3>{"Data Modeling & Governance"}</h3>
            </div>
            <div>
              <h3>{"Real-Time Data Streaming"}</h3>
            </div>
          </div>
        </div>
      </section>
      <section className={"section delivery-detail"} id={"delivery"}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"section-tag"}>{"HOW WE WORK"}</p>
            <h2>{"From planning to delivery"}</h2>
          </header>
          <div className={"process-grid"} data-process={"service"}>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Modular ELT/ETL pipelines with automated data quality checks."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Scalable cloud data warehousing designed for analytical workloads."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Clear data modeling that supports both BI dashboards and AI initiatives."}</p>
            </article>
          </div>
        </div>
      </section>
      <section className={"section tech-detail"} id={"technologies"}>
        <div className={"wrap tool-layout"}>
          <div>
            <p className={"section-tag"}>{"TECHNOLOGIES"}</p>
            <h2>{"Tools that may fit the work"}</h2>
            <p>{"The stack depends on your existing systems and project needs."}</p>
          </div>
          <ul className={"technology-tokens"}>
            <li>{"Python"}</li>
            <li>{"SQL"}</li>
            <li>{"Apache Spark"}</li>
            <li>{"Snowflake"}</li>
            <li>{"BigQuery"}</li>
            <li>{"Power BI"}</li>
          </ul>
        </div>
      </section>
      <section className={"section lavender related-section"}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"eyebrow"}>
              <i></i>
              {"ALSO EXPLORE"}
            </p>
            <h2>{"Related services"}</h2>
          </header>
          <div className={"grid related-grid"}>
            <a className={"card service"} href={"/services/cloud-solutions/"} data-filter-item={"Scale"} data-search={"Cloud Solutions Resilient cloud architecture, migration, and DevOps automation designed for security and cost efficiency. AWS Microsoft Azure Google Cloud Docker Kubernetes Terraform"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11.5-1.2A4.6 4.6 0 0 0 7 18Z"}></path>
                </svg>
              </span>
              <h3>{"Cloud Solutions"}</h3>
              <p>{"Resilient cloud architecture, migration, and DevOps automation designed for security and cost efficiency."}</p>
              <span className={"card-more"}>{"View service"}</span>
            </a>
            <a className={"card service"} href={"/services/ai-automation/"} data-filter-item={"Scale"} data-search={"Artificial Intelligence & Automation Practical AI integration and intelligent workflow automation built with governance and human oversight. Python LangChain OpenAI / Gemini APIs FastAPI Vector Databases"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <rect x={"5"} y={"5"} width={"14"} height={"14"} rx={"2"}></rect>
                  <rect x={"9"} y={"9"} width={"6"} height={"6"}></rect>
                  <path d={"M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"}></path>
                </svg>
              </span>
              <h3>{"Artificial Intelligence & Automation"}</h3>
              <p>{"Practical AI integration and intelligent workflow automation built with governance and human oversight."}</p>
              <span className={"card-more"}>{"View service"}</span>
            </a>
            <a className={"card service"} href={"/services/enterprise-applications/"} data-filter-item={"Build"} data-search={"Enterprise Application Solutions Integrated enterprise platforms, ERP/CRM extensions, and internal portals tailored to complex workflows. React TypeScript Node.js Java .NET REST/GraphQL SSO/OAuth"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"}></path>
                </svg>
              </span>
              <h3>{"Enterprise Application Solutions"}</h3>
              <p>{"Integrated enterprise platforms, ERP/CRM extensions, and internal portals tailored to complex workflows."}</p>
              <span className={"card-more"}>{"View service"}</span>
            </a>
          </div>
        </div>
      </section>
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

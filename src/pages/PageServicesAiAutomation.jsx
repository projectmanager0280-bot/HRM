export default function PageServicesAiAutomation() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/service-ai-automation.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Artificial Intelligence & Automation"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / SCALE"}
          </p>
          <h1>{"Artificial Intelligence & Automation"}</h1>
          <p className={"lede"}>{"Applying AI and automation where they create measurable operational impact."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=ai-automation"}>{"Discuss this service"}</a>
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
            <p>{"We help enterprises move beyond experimentation to practical AI and automation—integrating intelligent document processing, predictive analytics, and governed AI workflows into real business operations."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Repetitive, high-volume manual workflows consuming team capacity."}</li>
                  <li>{"Difficulty integrating AI capabilities safely with enterprise data."}</li>
                  <li>{"Lack of governance, observability, and human-in-the-loop controls."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Reduced manual effort on repetitive operational tasks"}</li>
                  <li>{"Faster information retrieval and decision support"}</li>
                  <li>{"Governed, auditable AI deployments"}</li>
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
              <h3>{"Intelligent Process Automation"}</h3>
            </div>
            <div>
              <h3>{"Enterprise AI & LLM Integration"}</h3>
            </div>
            <div>
              <h3>{"Document & Workflow Processing"}</h3>
            </div>
            <div>
              <h3>{"Predictive Analytics"}</h3>
            </div>
            <div>
              <h3>{"AI Governance & Evaluation"}</h3>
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
              <p>{"Use-case prioritization focused on measurable ROI and feasibility."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Secure integration with enterprise APIs and access controls."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Human-in-the-loop validation and continuous monitoring."}</p>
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
            <li>{"LangChain"}</li>
            <li>{"OpenAI / Gemini APIs"}</li>
            <li>{"FastAPI"}</li>
            <li>{"Vector Databases"}</li>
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
            <a className={"card service"} href={"/services/software-development/"} data-filter-item={"Build"} data-search={"Software Development Custom enterprise applications engineered for resilience, maintainability, and long-term business value. React TypeScript Node.js Python Java .NET PostgreSQL"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"}></path>
                </svg>
              </span>
              <h3>{"Software Development"}</h3>
              <p>{"Custom enterprise applications engineered for resilience, maintainability, and long-term business value."}</p>
              <span className={"card-more"}>{"View service"}</span>
            </a>
            <a className={"card service"} href={"/services/digital-transformation/"} data-filter-item={"Build"} data-search={"Digital Transformation Modernizing workflows, customer touchpoints, and operational systems for an agile digital enterprise. React Next.js Cloud-Native APIs Event-Driven Architecture REST/GraphQL"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M20 9a8 8 0 0 0-14-4L3 8m0-5v5h5m-4 7a8 8 0 0 0 14 4l3-3m0 5v-5h-5"}></path>
                </svg>
              </span>
              <h3>{"Digital Transformation"}</h3>
              <p>{"Modernizing workflows, customer touchpoints, and operational systems for an agile digital enterprise."}</p>
              <span className={"card-more"}>{"View service"}</span>
            </a>
            <a className={"card service"} href={"/services/data-engineering/"} data-filter-item={"Scale"} data-search={"Data Engineering & Analytics Reliable data pipelines, modern warehousing, and analytics foundations that turn raw data into clarity. Python SQL Apache Spark Snowflake BigQuery Power BI"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <ellipse cx={"12"} cy={"5"} rx={"8"} ry={"3"}></ellipse>
                  <path d={"M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"}></path>
                </svg>
              </span>
              <h3>{"Data Engineering & Analytics"}</h3>
              <p>{"Reliable data pipelines, modern warehousing, and analytics foundations that turn raw data into clarity."}</p>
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

export default function PageServicesCloudSolutions() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/editorial-cloud.webp)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Cloud Solutions"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / SCALE"}
          </p>
          <h1>{"Cloud Solutions"}</h1>
          <p className={"lede"}>{"Building scalable, observable, and cost-governed cloud foundations."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=cloud-solutions"}>{"Discuss this service"}</a>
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
            <p>{"Whether migrating workloads from on-premises infrastructure or optimizing cloud-native applications, we design cloud environments that balance performance, security, and operational control."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Unpredictable cloud spending and underutilized infrastructure resources."}</li>
                  <li>{"Complex, high-risk migrations of business-critical workloads."}</li>
                  <li>{"Manual deployment pipelines causing slow and error-prone releases."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Improved system availability and disaster recovery readiness"}</li>
                  <li>{"Faster, more predictable software release cycles"}</li>
                  <li>{"Transparent cloud governance and resource efficiency"}</li>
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
              <h3>{"Cloud Architecture & Migration"}</h3>
            </div>
            <div>
              <h3>{"Containerization & Orchestration"}</h3>
            </div>
            <div>
              <h3>{"CI/CD & DevOps Automation"}</h3>
            </div>
            <div>
              <h3>{"Infrastructure as Code (IaC)"}</h3>
            </div>
            <div>
              <h3>{"Cloud Cost & Performance Optimization"}</h3>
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
              <p>{"Infrastructure-as-Code (IaC) for repeatable, auditable environments."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Zero-downtime migration strategies tailored to workload criticality."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Automated CI/CD pipelines with built-in observability and governance."}</p>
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
            <li>{"AWS"}</li>
            <li>{"Microsoft Azure"}</li>
            <li>{"Google Cloud"}</li>
            <li>{"Docker"}</li>
            <li>{"Kubernetes"}</li>
            <li>{"Terraform"}</li>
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
            <a className={"card service"} href={"/services/cybersecurity/"} data-filter-item={"Protect"} data-search={"Cybersecurity Security-first engineering, vulnerability assessments, and cloud hardening to protect enterprise assets. OAuth 2.0 / OIDC OWASP Standards Cloud IAM WAF SAST / DAST"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <rect x={"5"} y={"11"} width={"14"} height={"10"} rx={"2"}></rect>
                  <path d={"M8 11V7a4 4 0 1 1 8 0v4m-4 4v2"}></path>
                </svg>
              </span>
              <h3>{"Cybersecurity"}</h3>
              <p>{"Security-first engineering, vulnerability assessments, and cloud hardening to protect enterprise assets."}</p>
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

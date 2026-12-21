export default function PageServicesQualityEngineering() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/service-quality-engineering.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Quality Engineering & Testing"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / PROTECT"}
          </p>
          <h1>{"Quality Engineering & Testing"}</h1>
          <p className={"lede"}>{"Embedding quality across the entire software delivery lifecycle."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=quality-engineering"}>{"Discuss this service"}</a>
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
            <p>{"Quality is not a final checkpoint—it is an engineering discipline. Our quality engineering practices combine automated testing, performance validation, and security checks to give teams confidence in every release."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Late-stage defect discovery leading to costly rework and delayed launches."}</li>
                  <li>{"Manual regression cycles that bottleneck agile release schedules."}</li>
                  <li>{"Performance degradation under peak user loads."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Higher release confidence and fewer production incidents"}</li>
                  <li>{"Faster regression cycles and shorter feedback loops"}</li>
                  <li>{"Consistent user experience across browsers and devices"}</li>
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
              <h3>{"Test Automation Frameworks"}</h3>
            </div>
            <div>
              <h3>{"API & Integration Testing"}</h3>
            </div>
            <div>
              <h3>{"Performance & Load Testing"}</h3>
            </div>
            <div>
              <h3>{"Functional & Regression QA"}</h3>
            </div>
            <div>
              <h3>{"Continuous Testing in CI/CD"}</h3>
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
              <p>{"Shift-left testing integrated directly into CI/CD pipelines."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Maintainable automated test suites for UI, API, and integration layers."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Load, stress, and reliability testing simulating real-world traffic."}</p>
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
            <li>{"Playwright"}</li>
            <li>{"Cypress"}</li>
            <li>{"Selenium"}</li>
            <li>{"JMeter"}</li>
            <li>{"Postman"}</li>
            <li>{"GitHub Actions"}</li>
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

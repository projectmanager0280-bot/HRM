export default function PageServicesCybersecurity() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/service-cybersecurity.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Cybersecurity"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / PROTECT"}
          </p>
          <h1>{"Cybersecurity"}</h1>
          <p className={"lede"}>{"Building resilient systems with security embedded by design."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=cybersecurity"}>{"Discuss this service"}</a>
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
            <p>{"Security is foundational to digital trust. We help organizations strengthen their application and cloud security posture through secure coding practices, architecture reviews, and proactive vulnerability management."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Expanding attack surfaces across cloud, APIs, and distributed applications."}</li>
                  <li>{"Security reviews happening too late in the development lifecycle."}</li>
                  <li>{"Managing identity, access, and data protection across environments."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Reduced exposure to common application and cloud vulnerabilities"}</li>
                  <li>{"Stronger protection for sensitive business and customer data"}</li>
                  <li>{"Security practices aligned with modern engineering velocity"}</li>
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
              <h3>{"Application Security & Code Reviews"}</h3>
            </div>
            <div>
              <h3>{"Cloud Security Posture Hardening"}</h3>
            </div>
            <div>
              <h3>{"Identity & Access Management (IAM)"}</h3>
            </div>
            <div>
              <h3>{"API Security & Authentication"}</h3>
            </div>
            <div>
              <h3>{"DevSecOps Pipeline Integration"}</h3>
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
              <p>{"Security-by-design integrated into architecture and code reviews."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Automated dependency, container, and static code scanning in CI/CD."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Least-privilege access controls and encrypted data pipelines."}</p>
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
            <li>{"OAuth 2.0 / OIDC"}</li>
            <li>{"OWASP Standards"}</li>
            <li>{"Cloud IAM"}</li>
            <li>{"WAF"}</li>
            <li>{"SAST / DAST"}</li>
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
            <a className={"card service"} href={"/services/quality-engineering/"} data-filter-item={"Protect"} data-search={"Quality Engineering & Testing Comprehensive QA, test automation, and performance engineering to ensure every release is production-ready. Playwright Cypress Selenium JMeter Postman GitHub Actions"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <path d={"M12 22s7-3 7-9V5l-7-3-7 3v8c0 6 7 9 7 9Z"}></path>
                  <path d={"m9 12 2 2 4-4"}></path>
                </svg>
              </span>
              <h3>{"Quality Engineering & Testing"}</h3>
              <p>{"Comprehensive QA, test automation, and performance engineering to ensure every release is production-ready."}</p>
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

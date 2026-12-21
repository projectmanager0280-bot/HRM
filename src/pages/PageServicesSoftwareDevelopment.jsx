export default function PageServicesSoftwareDevelopment() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/editorial-lab.webp)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Software Development"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / BUILD"}
          </p>
          <h1>{"Software Development"}</h1>
          <p className={"lede"}>{"Designing and building modular software systems that power core business operations."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=software-development"}>{"Discuss this service"}</a>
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
            <p>{"Modern organizations rely on software that can adapt as fast as their markets. We engineer custom web, mobile, and backend platforms using clean architecture, automated testing, and scalable design patterns."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Legacy monolithic systems that slow down feature delivery and increase maintenance costs."}</li>
                  <li>{"Disconnected internal tools creating data silos across departments."}</li>
                  <li>{"Performance bottlenecks under growing user and transaction volumes."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Faster time-to-market for new digital products"}</li>
                  <li>{"Reduced technical debt and operational friction"}</li>
                  <li>{"Consistent performance and reliability at scale"}</li>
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
              <h3>{"Custom Enterprise Web Applications"}</h3>
            </div>
            <div>
              <h3>{"API Design & Microservices Architecture"}</h3>
            </div>
            <div>
              <h3>{"Legacy Application Modernization"}</h3>
            </div>
            <div>
              <h3>{"Cross-Platform Mobile Engineering"}</h3>
            </div>
            <div>
              <h3>{"System Integration & Middleware"}</h3>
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
              <p>{"Domain-driven architecture aligned with your operational workflows."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Iterative delivery with continuous integration and automated quality gates."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Clean, well-documented codebases built for long-term maintainability."}</p>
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
            <li>{"React"}</li>
            <li>{"TypeScript"}</li>
            <li>{"Node.js"}</li>
            <li>{"Python"}</li>
            <li>{"Java"}</li>
            <li>{".NET"}</li>
            <li>{"PostgreSQL"}</li>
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

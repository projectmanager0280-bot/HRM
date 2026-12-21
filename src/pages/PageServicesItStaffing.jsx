export default function PageServicesItStaffing() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/service-it-staffing.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"IT Staffing & Talent Solutions"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / ADVISE"}
          </p>
          <h1>{"IT Staffing & Talent Solutions"}</h1>
          <p className={"lede"}>{"Extending your engineering capacity with vetted technology professionals."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=it-staffing"}>{"Discuss this service"}</a>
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
            <p>{"Building high-performing technology teams takes time. We help organizations scale their engineering, quality assurance, cloud, and data capabilities with professionals who integrate smoothly into your workflows and culture."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Long hiring cycles delaying critical project milestones."}</li>
                  <li>{"Difficulty sourcing specialized skills in cloud, data, or modern frontend/backend stacks."}</li>
                  <li>{"Need for flexible team scaling across project phases."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Faster ramp-up for priority technology initiatives"}</li>
                  <li>{"Access to specialized technical expertise on demand"}</li>
                  <li>{"Seamless collaboration with your internal teams"}</li>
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
              <h3>{"Dedicated Engineering Augmentation"}</h3>
            </div>
            <div>
              <h3>{"Full-Stack & Mobile Developers"}</h3>
            </div>
            <div>
              <h3>{"QA & Automation Specialists"}</h3>
            </div>
            <div>
              <h3>{"Cloud & DevOps Engineers"}</h3>
            </div>
            <div>
              <h3>{"Data & Analytics Professionals"}</h3>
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
              <p>{"Technical vetting focused on real-world engineering problem solving."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Alignment on communication, timezone, and delivery practices."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Ongoing support to ensure smooth onboarding and retention."}</p>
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
            <li>{"Full-Stack"}</li>
            <li>{"Cloud & DevOps"}</li>
            <li>{"QA Automation"}</li>
            <li>{"Data Engineering"}</li>
            <li>{"UI/UX"}</li>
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
            <a className={"card service"} href={"/services/it-consulting/"} data-filter-item={"Advise"} data-search={"IT Consulting Pragmatic technology advisory helping leadership make sound architecture, platform, and delivery decisions. Enterprise Architecture Agile Delivery Cloud Governance API Strategy"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <circle cx={"12"} cy={"12"} r={"9"}></circle>
                  <path d={"m15 9-2 4-4 2 2-4 4-2Z"}></path>
                </svg>
              </span>
              <h3>{"IT Consulting"}</h3>
              <p>{"Pragmatic technology advisory helping leadership make sound architecture, platform, and delivery decisions."}</p>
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

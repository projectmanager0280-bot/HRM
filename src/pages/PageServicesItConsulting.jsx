export default function PageServicesItConsulting() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/service-it-consulting.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"IT Consulting"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / ADVISE"}
          </p>
          <h1>{"IT Consulting"}</h1>
          <p className={"lede"}>{"Bridging business strategy and technical execution with clarity."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=it-consulting"}>{"Discuss this service"}</a>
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
            <p>{"Technology investments carry long-term consequences. We partner with business and technology leaders to evaluate architectures, define delivery roadmaps, and align engineering initiatives with measurable business priorities."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Unclear technology roadmaps or misaligned IT and business priorities."}</li>
                  <li>{"Complex vendor and platform selection decisions."}</li>
                  <li>{"Scaling engineering processes as organizations grow."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Informed technology investment decisions"}</li>
                  <li>{"Reduced architectural risk before major build commitments"}</li>
                  <li>{"Stronger alignment between leadership and engineering teams"}</li>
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
              <h3>{"Technology Strategy & Roadmapping"}</h3>
            </div>
            <div>
              <h3>{"Enterprise Architecture Advisory"}</h3>
            </div>
            <div>
              <h3>{"Platform & Vendor Evaluation"}</h3>
            </div>
            <div>
              <h3>{"Delivery Process Optimization"}</h3>
            </div>
            <div>
              <h3>{"Technical Due Diligence"}</h3>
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
              <p>{"Objective architecture reviews and technical due diligence."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Practical, vendor-neutral recommendations grounded in engineering reality."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Clear implementation blueprints with defined milestones."}</p>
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
            <li>{"Enterprise Architecture"}</li>
            <li>{"Agile Delivery"}</li>
            <li>{"Cloud Governance"}</li>
            <li>{"API Strategy"}</li>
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

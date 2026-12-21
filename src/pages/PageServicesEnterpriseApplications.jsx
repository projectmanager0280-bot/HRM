export default function PageServicesEnterpriseApplications() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/service-enterprise-applications.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <a href={"/services/"} className={""}>{"Services"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Enterprise Application Solutions"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SERVICE / BUILD"}
          </p>
          <h1>{"Enterprise Application Solutions"}</h1>
          <p className={"lede"}>{"Connecting core business systems into cohesive enterprise platforms."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?service=enterprise-applications"}>{"Discuss this service"}</a>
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
            <p>{"Growing enterprises need internal and customer-facing platforms that reflect their exact operational structure. We build and integrate enterprise applications that unify finance, HR, operations, and customer workflows."}</p>
            <div className={"comparison-grid"}>
              <div>
                <h3>{"Common challenges"}</h3>
                <ul>
                  <li>{"Off-the-shelf software that does not fit specialized business processes."}</li>
                  <li>{"Disconnected enterprise systems requiring manual data re-entry."}</li>
                  <li>{"Complex role-based access and compliance requirements."}</li>
                </ul>
              </div>
              <div>
                <h3>{"What we aim to improve"}</h3>
                <ul>
                  <li>{"Unified operations across departments"}</li>
                  <li>{"Elimination of manual data reconciliation"}</li>
                  <li>{"Scalable internal platforms tailored to your organization"}</li>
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
              <h3>{"Custom Enterprise Portals"}</h3>
            </div>
            <div>
              <h3>{"ERP & CRM Integration"}</h3>
            </div>
            <div>
              <h3>{"Role-Based Access & Identity Integration"}</h3>
            </div>
            <div>
              <h3>{"Workflow & Approval Engines"}</h3>
            </div>
            <div>
              <h3>{"Reporting & Operational Dashboards"}</h3>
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
              <p>{"Deep discovery of cross-departmental workflows and permissions."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"API-first integration with existing ERP, CRM, and identity systems."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"Delivery approach"}</span>
              <h3></h3>
              <p>{"Modular, role-based interfaces designed for daily productivity."}</p>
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
            <li>{"Java"}</li>
            <li>{".NET"}</li>
            <li>{"REST/GraphQL"}</li>
            <li>{"SSO/OAuth"}</li>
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

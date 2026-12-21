export default function PageServices() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/editorial-hero.webp)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Services"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"WHAT WE DO"}
          </p>
          <h1>{"Software services for what comes next."}</h1>
          <p className={"lede"}>{"From custom applications and cloud to quality engineering, enterprise platforms, and the people to deliver them."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"#services-directory"}>{"Browse services"}</a>
            <a className={"button ghost"} href={"/contact/"}>{"Tell us what you need"}</a>
          </div>
        </div>
      </section>
      <section className={"section"} id={"services-directory"}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"section-tag"}>{"SERVICE DIRECTORY"}</p>
            <h2>{"Explore the full range of services"}</h2>
            <p>{"Search by a service or technology, or choose a category."}</p>
          </header>
          <div className={"filterbar"} data-filters="">
            <div className={"filter-controls"} role={"group"} aria-label={"Filter services"}>
              <button type={"button"} data-category={"All"} aria-pressed={"true"}>{"All"}</button>
              <button type={"button"} data-category={"Build"} aria-pressed={"false"}>{"Build"}</button>
              <button type={"button"} data-category={"Scale"} aria-pressed={"false"}>{"Scale"}</button>
              <button type={"button"} data-category={"Protect"} aria-pressed={"false"}>{"Protect"}</button>
              <button type={"button"} data-category={"Advise"} aria-pressed={"false"}>{"Advise"}</button>
            </div>
            <label className={"search"}>
              {"Search services "}
              <input type={"search"} placeholder={"Try cloud or React"} data-service-search="" />
            </label>
          </div>
          <p className={"results"} data-service-count="" aria-live={"polite"}>{"10 services"}</p>
          <div className={"grid "}>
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
            <a className={"card service"} href={"/services/it-staffing/"} data-filter-item={"Advise"} data-search={"IT Staffing & Talent Solutions Skilled engineering, QA, cloud, and data professionals integrated seamlessly into your delivery teams. Full-Stack Cloud & DevOps QA Automation Data Engineering UI/UX"}>
              <span className={"icon"} aria-hidden={"true"}>
                <svg width={"26"} height={"26"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.6"} strokeLinecap={"round"} strokeLinejoin={"round"}>
                  <circle cx={"9"} cy={"7"} r={"4"}></circle>
                  <path d={"M2 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2m2-18a4 4 0 0 1 0 8m4 10v-2a5 5 0 0 0-3-4"}></path>
                </svg>
              </span>
              <h3>{"IT Staffing & Talent Solutions"}</h3>
              <p>{"Skilled engineering, QA, cloud, and data professionals integrated seamlessly into your delivery teams."}</p>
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
          <div className={"empty"} hidden data-empty="">{"No matching services. Try a different term or choose All."}</div>
        </div>
      </section>
      <section className={"feature-detail section"}>
        <div className={"wrap"}>
          <div className={"feature-detail-copy"}>
            <p className={"section-tag"}>{"IN PRACTICE"}</p>
            <h2>{"Start with a challenge, not a service name."}</h2>
            <p>{"Use the project examples to see what an application modernization, cloud migration, or testing engagement could look like."}</p>
            <div className={"actions"}>
              <a href={"/#use-cases"} className={"button outline"}>{"Browse project examples"}</a>
            </div>
          </div>
          <img src={"/zulu-assets/solutions-roadmap.svg"} width={"887"} height={"443"} alt={""} loading={"lazy"} className={"detail-photo"} />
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

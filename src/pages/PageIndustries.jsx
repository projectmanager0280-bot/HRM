export default function PageIndustries() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/industries-grid.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Industries"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"INDUSTRIES"}
          </p>
          <h1>{"Technology for the way your industry works."}</h1>
          <p className={"lede"}>{"Different industries face different constraints. Explore the workflows, systems, and modernization opportunities that matter to yours."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"#sectors"}>{"Find your industry"}</a>
          </div>
        </div>
      </section>
      <div id={"sectors"}>
        <section className={"section "}>
          <div className={"wrap"}>
            <header className={"section-head"}>
              <p className={"eyebrow"}>
                <i></i>
                {"SECTORS"}
              </p>
              <h2>{"Explore your industry."}</h2>
              <p>{"Select a sector to open its challenges, practical opportunities, and related services."}</p>
            </header>
            <nav className={"sectors-grid"} aria-label={"Browse industries"}>
              <a href={"#banking-financial-services"}>
                <h3>{"Banking & Financial Services"}</h3>
                <p>{"Modernizing core financial platforms, digital onboarding, and secure data pipelines for regulated institutions."}</p>
                <span className={"card-more"}>{"See industry opportunities"}</span>
              </a>
              <a href={"#healthcare"}>
                <h3>{"Healthcare"}</h3>
                <p>{"Building interoperable, privacy-conscious digital health platforms and patient-centric applications."}</p>
                <span className={"card-more"}>{"See industry opportunities"}</span>
              </a>
              <a href={"#retail-ecommerce"}>
                <h3>{"Retail & E-commerce"}</h3>
                <p>{"Engineering scalable commerce platforms, inventory visibility, and personalized customer journeys."}</p>
                <span className={"card-more"}>{"See industry opportunities"}</span>
              </a>
              <a href={"#manufacturing"}>
                <h3>{"Manufacturing"}</h3>
                <p>{"Connecting shop-floor operations, supply chain visibility, and enterprise resource systems."}</p>
                <span className={"card-more"}>{"See industry opportunities"}</span>
              </a>
              <a href={"#education"}>
                <h3>{"Education"}</h3>
                <p>{"Creating accessible learning platforms, student information portals, and scalable digital campuses."}</p>
                <span className={"card-more"}>{"See industry opportunities"}</span>
              </a>
              <a href={"#travel-hospitality"}>
                <h3>{"Travel & Hospitality"}</h3>
                <p>{"Delivering frictionless booking engines, guest experience portals, and real-time operational coordination."}</p>
                <span className={"card-more"}>{"See industry opportunities"}</span>
              </a>
              <a href={"#information-technology"}>
                <h3>{"Information Technology"}</h3>
                <p>{"Partnering with technology-driven organizations to accelerate product engineering, QA, and cloud delivery."}</p>
                <span className={"card-more"}>{"See industry opportunities"}</span>
              </a>
            </nav>
            <div className={"sector-profiles"}>
              <details className={"industry industry-profile"} id={"banking-financial-services"}>
                <summary>{"Banking & Financial Services"}</summary>
                <div>
                  <p>{"Modernizing core financial platforms, digital onboarding, and secure data pipelines for regulated institutions."}</p>
                  <div className={"comparison-grid"}>
                    <div>
                      <h3>{"Common challenges"}</h3>
                      <ul>
                        <li>{"Legacy core systems that limit real-time digital experiences."}</li>
                        <li>{"Strict security, auditability, and data governance requirements."}</li>
                      </ul>
                    </div>
                    <div>
                      <h3>{"What we can help you build"}</h3>
                      <ul>
                        <li>{"API-driven banking and seamless omnichannel customer journeys."}</li>
                        <li>{"Automated compliance reporting and fraud-resilient architectures."}</li>
                      </ul>
                    </div>
                  </div>
                  <div className={"related"}>
                    <a href={"/services/software-development/"} className={"pill-link"}>{"Software Development"}</a>
                    <a href={"/services/cybersecurity/"} className={"pill-link"}>{"Cybersecurity"}</a>
                    <a href={"/services/data-engineering/"} className={"pill-link"}>{"Data Engineering & Analytics"}</a>
                  </div>
                </div>
              </details>
              <details className={"industry industry-profile"} id={"healthcare"}>
                <summary>{"Healthcare"}</summary>
                <div>
                  <p>{"Building interoperable, privacy-conscious digital health platforms and patient-centric applications."}</p>
                  <div className={"comparison-grid"}>
                    <div>
                      <h3>{"Common challenges"}</h3>
                      <ul>
                        <li>{"Fragmented clinical and administrative data across systems."}</li>
                        <li>{"High standards for data privacy, uptime, and accessibility."}</li>
                      </ul>
                    </div>
                    <div>
                      <h3>{"What we can help you build"}</h3>
                      <ul>
                        <li>{"Unified patient portals and streamlined care-team workflows."}</li>
                        <li>{"Interoperable data pipelines for operational and clinical insights."}</li>
                      </ul>
                    </div>
                  </div>
                  <div className={"related"}>
                    <a href={"/services/cloud-solutions/"} className={"pill-link"}>{"Cloud Solutions"}</a>
                    <a href={"/services/quality-engineering/"} className={"pill-link"}>{"Quality Engineering & Testing"}</a>
                    <a href={"/services/enterprise-applications/"} className={"pill-link"}>{"Enterprise Application Solutions"}</a>
                  </div>
                </div>
              </details>
              <details className={"industry industry-profile"} id={"retail-ecommerce"}>
                <summary>{"Retail & E-commerce"}</summary>
                <div>
                  <p>{"Engineering scalable commerce platforms, inventory visibility, and personalized customer journeys."}</p>
                  <div className={"comparison-grid"}>
                    <div>
                      <h3>{"Common challenges"}</h3>
                      <ul>
                        <li>{"Traffic spikes during seasonal events straining storefront performance."}</li>
                        <li>{"Disconnected inventory, order management, and customer data."}</li>
                      </ul>
                    </div>
                    <div>
                      <h3>{"What we can help you build"}</h3>
                      <ul>
                        <li>{"Composable commerce architectures with fast, responsive storefronts."}</li>
                        <li>{"Real-time inventory and demand analytics across channels."}</li>
                      </ul>
                    </div>
                  </div>
                  <div className={"related"}>
                    <a href={"/services/software-development/"} className={"pill-link"}>{"Software Development"}</a>
                    <a href={"/services/digital-transformation/"} className={"pill-link"}>{"Digital Transformation"}</a>
                    <a href={"/services/cloud-solutions/"} className={"pill-link"}>{"Cloud Solutions"}</a>
                  </div>
                </div>
              </details>
              <details className={"industry industry-profile"} id={"manufacturing"}>
                <summary>{"Manufacturing"}</summary>
                <div>
                  <p>{"Connecting shop-floor operations, supply chain visibility, and enterprise resource systems."}</p>
                  <div className={"comparison-grid"}>
                    <div>
                      <h3>{"Common challenges"}</h3>
                      <ul>
                        <li>{"Manual reporting between production lines and enterprise systems."}</li>
                        <li>{"Limited real-time visibility into supply chain and equipment status."}</li>
                      </ul>
                    </div>
                    <div>
                      <h3>{"What we can help you build"}</h3>
                      <ul>
                        <li>{"Integrated operational dashboards and automated workflow approvals."}</li>
                        <li>{"Predictive maintenance and data-driven production planning."}</li>
                      </ul>
                    </div>
                  </div>
                  <div className={"related"}>
                    <a href={"/services/enterprise-applications/"} className={"pill-link"}>{"Enterprise Application Solutions"}</a>
                    <a href={"/services/data-engineering/"} className={"pill-link"}>{"Data Engineering & Analytics"}</a>
                    <a href={"/services/ai-automation/"} className={"pill-link"}>{"Artificial Intelligence & Automation"}</a>
                  </div>
                </div>
              </details>
              <details className={"industry industry-profile"} id={"education"}>
                <summary>{"Education"}</summary>
                <div>
                  <p>{"Creating accessible learning platforms, student information portals, and scalable digital campuses."}</p>
                  <div className={"comparison-grid"}>
                    <div>
                      <h3>{"Common challenges"}</h3>
                      <ul>
                        <li>{"Outdated administrative portals and fragmented learning tools."}</li>
                        <li>{"Need for accessible, mobile-friendly experiences for students and faculty."}</li>
                      </ul>
                    </div>
                    <div>
                      <h3>{"What we can help you build"}</h3>
                      <ul>
                        <li>{"Modern learning management integrations and unified student portals."}</li>
                        <li>{"Cloud-hosted platforms that scale reliably during peak enrollment."}</li>
                      </ul>
                    </div>
                  </div>
                  <div className={"related"}>
                    <a href={"/services/software-development/"} className={"pill-link"}>{"Software Development"}</a>
                    <a href={"/services/cloud-solutions/"} className={"pill-link"}>{"Cloud Solutions"}</a>
                    <a href={"/services/quality-engineering/"} className={"pill-link"}>{"Quality Engineering & Testing"}</a>
                  </div>
                </div>
              </details>
              <details className={"industry industry-profile"} id={"travel-hospitality"}>
                <summary>{"Travel & Hospitality"}</summary>
                <div>
                  <p>{"Delivering frictionless booking engines, guest experience portals, and real-time operational coordination."}</p>
                  <div className={"comparison-grid"}>
                    <div>
                      <h3>{"Common challenges"}</h3>
                      <ul>
                        <li>{"Complex third-party reservation and payment integrations."}</li>
                        <li>{"High expectations for fast, mobile-first booking and check-in."}</li>
                      </ul>
                    </div>
                    <div>
                      <h3>{"What we can help you build"}</h3>
                      <ul>
                        <li>{"Unified booking and guest-service platforms."}</li>
                        <li>{"Automated operational workflows for property and fleet management."}</li>
                      </ul>
                    </div>
                  </div>
                  <div className={"related"}>
                    <a href={"/services/digital-transformation/"} className={"pill-link"}>{"Digital Transformation"}</a>
                    <a href={"/services/software-development/"} className={"pill-link"}>{"Software Development"}</a>
                    <a href={"/services/it-consulting/"} className={"pill-link"}>{"IT Consulting"}</a>
                  </div>
                </div>
              </details>
              <details className={"industry industry-profile"} id={"information-technology"}>
                <summary>{"Information Technology"}</summary>
                <div>
                  <p>{"Partnering with technology-driven organizations to accelerate product engineering, QA, and cloud delivery."}</p>
                  <div className={"comparison-grid"}>
                    <div>
                      <h3>{"Common challenges"}</h3>
                      <ul>
                        <li>{"Scaling engineering capacity without compromising code quality."}</li>
                        <li>{"Maintaining velocity across complex multi-team architectures."}</li>
                      </ul>
                    </div>
                    <div>
                      <h3>{"What we can help you build"}</h3>
                      <ul>
                        <li>{"Dedicated engineering and QA automation squads."}</li>
                        <li>{"Cloud-native modernization and DevSecOps enablement."}</li>
                      </ul>
                    </div>
                  </div>
                  <div className={"related"}>
                    <a href={"/services/it-staffing/"} className={"pill-link"}>{"IT Staffing & Talent Solutions"}</a>
                    <a href={"/services/quality-engineering/"} className={"pill-link"}>{"Quality Engineering & Testing"}</a>
                    <a href={"/services/cloud-solutions/"} className={"pill-link"}>{"Cloud Solutions"}</a>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </section>
      </div>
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

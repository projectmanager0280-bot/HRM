export default function Home() {
  return (
    <>
      <section className={"campaign"} aria-label={"Featured services"} aria-roledescription={"carousel"}>
        <article className={"hero-slide slide-0"} data-slide={"0"}>
          <div className={"campaign-copy"}>
            <p className={"section-tag"}>{"ZULU TECHNOLOGIES"}</p>
            <h1>{"Software built for the way you work."}</h1>
            <p>{"Zulu Technologies builds and modernizes web, mobile, and enterprise software, with quality engineering built in."}</p>
            <a className={"button ghost"} href={"/services/"}>{"Explore our services"}</a>
          </div>
        </article>
        <article className={"hero-slide slide-1"} data-slide={"1"} hidden>
          <div className={"campaign-copy"}>
            <p className={"section-tag"}>{"ZULU TECHNOLOGIES"}</p>
            <h2>{"Turn AI into a practical advantage."}</h2>
            <p>{"Start with the work that slows your team down. Build AI and automation with clear safeguards and people in control."}</p>
            <a className={"button ghost"} href={"/services/ai-automation/"}>{"Explore AI and automation"}</a>
          </div>
        </article>
        <article className={"hero-slide slide-2"} data-slide={"2"} hidden>
          <div className={"campaign-copy"}>
            <p className={"section-tag"}>{"ZULU TECHNOLOGIES"}</p>
            <h2>{"Make your cloud ready for what’s next."}</h2>
            <p>{"Plan your migration, improve release reliability, and give your team more visibility into infrastructure and costs."}</p>
            <a className={"button ghost"} href={"/services/cloud-solutions/"}>{"Explore cloud solutions"}</a>
          </div>
        </article>
        <div className={"slide-controls"} role={"group"} aria-label={"Choose featured slide"}>
          <button data-select-slide={"0"} type={"button"} aria-label={"Show slide 1: Software built for the way you work."} aria-pressed={"true"}></button>
          <button data-select-slide={"1"} type={"button"} aria-label={"Show slide 2: Turn AI into a practical advantage."} aria-pressed={"false"}></button>
          <button data-select-slide={"2"} type={"button"} aria-label={"Show slide 3: Make your cloud ready for what’s next."} aria-pressed={"false"}></button>
          <button className={"play-control"} type={"button"} data-motion-toggle="" hidden>{"Pause rotation"}</button>
        </div>
      </section>
      <div className={"showcase wrap"}>
        <article>
          <p className={"section-tag"}>{"SOFTWARE ENGINEERING"}</p>
          <h2>{"Build applications that are ready to grow"}</h2>
          <a className={"text-cta"} href={"/services/software-development/"}>{"Explore development"}</a>
        </article>
        <article>
          <p className={"section-tag"}>{"CLOUD & DEVOPS"}</p>
          <h2>{"Modernize critical systems without losing sight of day-to-day operations"}</h2>
          <a className={"text-cta"} href={"/services/cloud-solutions/"}>{"Explore cloud services"}</a>
        </article>
        <article>
          <p className={"section-tag"}>{"QUALITY ENGINEERING"}</p>
          <h2>{"Catch issues early and release with confidence"}</h2>
          <a className={"text-cta"} href={"/services/quality-engineering/"}>{"Explore quality engineering"}</a>
        </article>
      </div>
      <div className={"jump-shell"}>
        <div className={"wrap"}>
          <nav className={"jumpbar"} aria-label={"Jump to a section"}>
            <a className={""} href={"#who-we-are"}>{"Who we are"}</a>
            <a className={""} href={"#use-cases"}>{"Project examples"}</a>
            <a className={""} href={"#industry-solutions"}>{"Industries"}</a>
            <a className={""} href={"#how-we-help"}>{"How we help"}</a>
            <a className={""} href={"#our-expertise"}>{"Our expertise"}</a>
            <a className={""} href={"#faq"}>{"FAQ"}</a>
          </nav>
        </div>
      </div>
      <section className={"section company"} id={"who-we-are"}>
        <div className={"wrap split"}>
          <div>
            <p className={"section-tag"}>{"WHO WE ARE"}</p>
            <h2>{"Good software makes complex work simpler."}</h2>
            <p>{"We help organizations build new applications and modernize the systems they already rely on. Our work spans software development, cloud, quality engineering, data, AI, and consulting."}</p>
            <div className={"inline-links"}>
              <a className={"text-cta"} href={"/about/"}>{"About Zulu"}</a>
              <a className={"text-cta"} href={"/expertise/"}>{"Our expertise"}</a>
            </div>
          </div>
          <div className={"company-art"}>
            <div className={"company-visual"}></div>
            <div className={"company-art-text"}>
              <span>{"SOFTWARE SERVICES"}</span>
              <strong>{"Built together."}</strong>
            </div>
          </div>
        </div>
      </section>
      <section className={"principles motion-bands"} aria-label={"Engineering capabilities"}>
        <div className={"wrap cap-layout"}>
          <div className={"cap-intro"}>
            <p className={"section-tag"}>{"ENGINEERING CAPABILITIES"}</p>
            <h2>{"From new ideas to dependable systems."}</h2>
            <div className={"cap-steps"}>
              <button type={"button"} data-cap-prev="">{"Previous"}</button>
              <button type={"button"} data-cap-next="">{"Next"}</button>
            </div>
          </div>
          <div className={"cap-panels"}>
            <article className={"cap-band cap-0 is-active"}>
              <button type={"button"} className={"cap-trigger"} data-cap={"0"} aria-expanded={"true"} aria-controls={"cap-copy-0"}>
                <span>{"Build"}</span>
                <b aria-hidden={"true"}>{"+"}</b>
              </button>
              <div className={"cap-copy"} id={"cap-copy-0"}>
                <p>{"Design and build applications around the way your teams and customers work."}</p>
                <a className={"text-cta"} href={"/services/software-development/"}>{"Explore this service"}</a>
              </div>
            </article>
            <article className={"cap-band cap-1"}>
              <button type={"button"} className={"cap-trigger"} data-cap={"1"} aria-expanded={"false"} aria-controls={"cap-copy-1"}>
                <span>{"Modernize"}</span>
                <b aria-hidden={"true"}>{"+"}</b>
              </button>
              <div className={"cap-copy"} id={"cap-copy-1"} hidden>
                <p>{"Bring legacy systems and disconnected workflows onto a stronger foundation."}</p>
                <a className={"text-cta"} href={"/services/digital-transformation/"}>{"Explore this service"}</a>
              </div>
            </article>
            <article className={"cap-band cap-2"}>
              <button type={"button"} className={"cap-trigger"} data-cap={"2"} aria-expanded={"false"} aria-controls={"cap-copy-2"}>
                <span>{"Automate"}</span>
                <b aria-hidden={"true"}>{"+"}</b>
              </button>
              <div className={"cap-copy"} id={"cap-copy-2"} hidden>
                <p>{"Cut repetitive work with integrations, data pipelines, and responsible AI."}</p>
                <a className={"text-cta"} href={"/services/ai-automation/"}>{"Explore this service"}</a>
              </div>
            </article>
            <article className={"cap-band cap-3"}>
              <button type={"button"} className={"cap-trigger"} data-cap={"3"} aria-expanded={"false"} aria-controls={"cap-copy-3"}>
                <span>{"Improve"}</span>
                <b aria-hidden={"true"}>{"+"}</b>
              </button>
              <div className={"cap-copy"} id={"cap-copy-3"} hidden>
                <p>{"Use continuous testing and clear release checks to ship reliably."}</p>
                <a className={"text-cta"} href={"/services/quality-engineering/"}>{"Explore this service"}</a>
              </div>
            </article>
          </div>
        </div>
      </section>
      <section className={"section examples"} id={"use-cases"}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"section-tag"}>{"PROJECT EXAMPLES"}</p>
            <h2>{"Three ways we can help"}</h2>
            <p>{"See how Zulu might approach an application upgrade, a cloud migration, or a testing project. These are examples, not past client projects."}</p>
          </header>
          <div className={"example-tabs"} role={"group"} aria-label={"Choose a project example"}>
            <button type={"button"} data-pick-example={"0"} aria-controls={"example-modernization"} aria-pressed={"true"}>{"Application modernization"}</button>
            <button type={"button"} data-pick-example={"1"} aria-controls={"example-cloud"} aria-pressed={"false"}>{"Cloud modernization"}</button>
            <button type={"button"} data-pick-example={"2"} aria-controls={"example-quality"} aria-pressed={"false"}>{"Quality engineering"}</button>
          </div>
          <article className={"example-panel"} id={"example-modernization"} data-example={"0"}>
            <img src={"/zulu-assets/project-portal.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
            <div>
              <p className={"section-tag"}>{"Illustrative example · Application modernization"}</p>
              <h3>{"Replace a fragile internal portal without replacing everything at once."}</h3>
              <p>{"Map the current workflows and separate the portal from the systems it depends on. Release a small set of screens first, check how people use them, and migrate the remaining workflows in stages."}</p>
              <a className={"text-cta"} href={"/services/software-development/"}>{"Explore application modernization"}</a>
            </div>
          </article>
          <article className={"example-panel"} id={"example-cloud"} data-example={"1"} hidden>
            <img src={"/zulu-assets/project-migration.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
            <div>
              <p className={"section-tag"}>{"Illustrative example · Cloud modernization"}</p>
              <h3>{"Move a business-critical application to the cloud in phases."}</h3>
              <p>{"Start with a dependency inventory, decide how to validate performance and recovery, and move one workload before scheduling the rest."}</p>
              <a className={"text-cta"} href={"/services/cloud-solutions/"}>{"Explore cloud modernization"}</a>
            </div>
          </article>
          <article className={"example-panel"} id={"example-quality"} data-example={"2"} hidden>
            <img src={"/zulu-assets/project-regression.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
            <div>
              <p className={"section-tag"}>{"Illustrative example · Quality engineering"}</p>
              <h3>{"Make releases less dependent on manual regression testing."}</h3>
              <p>{"Identify the workflows that matter most, automate API and browser checks for them, then run those checks as part of the release pipeline."}</p>
              <a className={"text-cta"} href={"/services/quality-engineering/"}>{"Explore quality engineering"}</a>
            </div>
          </article>
        </div>
      </section>
      <section className={"section"} id={"industry-solutions"}>
        <div className={"wrap split industry-split"}>
          <div className={"industry-intro"}>
            <p className={"section-tag"}>{"INDUSTRIES"}</p>
            <h2>{"Start with the problem your industry needs to solve."}</h2>
            <p>{"Explore the kinds of workflows and systems we help organizations improve."}</p>
            <a className={"button outline"} href={"/industries/"}>{"View all industries"}</a>
            <img className={"industry-photo"} src={"/zulu-assets/editorial-industry.webp"} alt={""} width={"768"} height={"512"} loading={"lazy"} />
          </div>
          <div className={"industry-list"}>
            <details className={"industry"} id={"banking-financial-services"} open>
              <summary>{"Banking & Financial Services"}</summary>
              <div>
                <p>{"Modernizing core financial platforms, digital onboarding, and secure data pipelines for regulated institutions."}</p>
                <h3>{"Where we can help"}</h3>
                <ul>
                  <li>{"API-driven banking and seamless omnichannel customer journeys."}</li>
                  <li>{"Automated compliance reporting and fraud-resilient architectures."}</li>
                </ul>
                <div className={"related"}>
                  <a className={"pill-link"} href={"/services/software-development/"}>{"Software Development"}</a>
                  <a className={"pill-link"} href={"/services/data-engineering/"}>{"Data Engineering & Analytics"}</a>
                  <a className={"pill-link"} href={"/services/cybersecurity/"}>{"Cybersecurity"}</a>
                </div>
              </div>
            </details>
            <details className={"industry"} id={"healthcare"}>
              <summary>{"Healthcare"}</summary>
              <div>
                <p>{"Building interoperable, privacy-conscious digital health platforms and patient-centric applications."}</p>
                <h3>{"Where we can help"}</h3>
                <ul>
                  <li>{"Unified patient portals and streamlined care-team workflows."}</li>
                  <li>{"Interoperable data pipelines for operational and clinical insights."}</li>
                </ul>
                <div className={"related"}>
                  <a className={"pill-link"} href={"/services/cloud-solutions/"}>{"Cloud Solutions"}</a>
                  <a className={"pill-link"} href={"/services/quality-engineering/"}>{"Quality Engineering & Testing"}</a>
                  <a className={"pill-link"} href={"/services/enterprise-applications/"}>{"Enterprise Application Solutions"}</a>
                </div>
              </div>
            </details>
            <details className={"industry"} id={"retail-ecommerce"}>
              <summary>{"Retail & E-commerce"}</summary>
              <div>
                <p>{"Engineering scalable commerce platforms, inventory visibility, and personalized customer journeys."}</p>
                <h3>{"Where we can help"}</h3>
                <ul>
                  <li>{"Composable commerce architectures with fast, responsive storefronts."}</li>
                  <li>{"Real-time inventory and demand analytics across channels."}</li>
                </ul>
                <div className={"related"}>
                  <a className={"pill-link"} href={"/services/software-development/"}>{"Software Development"}</a>
                  <a className={"pill-link"} href={"/services/digital-transformation/"}>{"Digital Transformation"}</a>
                  <a className={"pill-link"} href={"/services/cloud-solutions/"}>{"Cloud Solutions"}</a>
                </div>
              </div>
            </details>
            <details className={"industry"} id={"manufacturing"}>
              <summary>{"Manufacturing"}</summary>
              <div>
                <p>{"Connecting shop-floor operations, supply chain visibility, and enterprise resource systems."}</p>
                <h3>{"Where we can help"}</h3>
                <ul>
                  <li>{"Integrated operational dashboards and automated workflow approvals."}</li>
                  <li>{"Predictive maintenance and data-driven production planning."}</li>
                </ul>
                <div className={"related"}>
                  <a className={"pill-link"} href={"/services/data-engineering/"}>{"Data Engineering & Analytics"}</a>
                  <a className={"pill-link"} href={"/services/ai-automation/"}>{"Artificial Intelligence & Automation"}</a>
                  <a className={"pill-link"} href={"/services/enterprise-applications/"}>{"Enterprise Application Solutions"}</a>
                </div>
              </div>
            </details>
            <details className={"industry"} id={"education"}>
              <summary>{"Education"}</summary>
              <div>
                <p>{"Creating accessible learning platforms, student information portals, and scalable digital campuses."}</p>
                <h3>{"Where we can help"}</h3>
                <ul>
                  <li>{"Modern learning management integrations and unified student portals."}</li>
                  <li>{"Cloud-hosted platforms that scale reliably during peak enrollment."}</li>
                </ul>
                <div className={"related"}>
                  <a className={"pill-link"} href={"/services/software-development/"}>{"Software Development"}</a>
                  <a className={"pill-link"} href={"/services/cloud-solutions/"}>{"Cloud Solutions"}</a>
                  <a className={"pill-link"} href={"/services/quality-engineering/"}>{"Quality Engineering & Testing"}</a>
                </div>
              </div>
            </details>
            <details className={"industry"} id={"travel-hospitality"}>
              <summary>{"Travel & Hospitality"}</summary>
              <div>
                <p>{"Delivering frictionless booking engines, guest experience portals, and real-time operational coordination."}</p>
                <h3>{"Where we can help"}</h3>
                <ul>
                  <li>{"Unified booking and guest-service platforms."}</li>
                  <li>{"Automated operational workflows for property and fleet management."}</li>
                </ul>
                <div className={"related"}>
                  <a className={"pill-link"} href={"/services/software-development/"}>{"Software Development"}</a>
                  <a className={"pill-link"} href={"/services/digital-transformation/"}>{"Digital Transformation"}</a>
                  <a className={"pill-link"} href={"/services/it-consulting/"}>{"IT Consulting"}</a>
                </div>
              </div>
            </details>
            <details className={"industry"} id={"information-technology"}>
              <summary>{"Information Technology"}</summary>
              <div>
                <p>{"Partnering with technology-driven organizations to accelerate product engineering, QA, and cloud delivery."}</p>
                <h3>{"Where we can help"}</h3>
                <ul>
                  <li>{"Dedicated engineering and QA automation squads."}</li>
                  <li>{"Cloud-native modernization and DevSecOps enablement."}</li>
                </ul>
                <div className={"related"}>
                  <a className={"pill-link"} href={"/services/cloud-solutions/"}>{"Cloud Solutions"}</a>
                  <a className={"pill-link"} href={"/services/quality-engineering/"}>{"Quality Engineering & Testing"}</a>
                  <a className={"pill-link"} href={"/services/it-staffing/"}>{"IT Staffing & Talent Solutions"}</a>
                </div>
              </div>
            </details>
          </div>
        </div>
      </section>
      <section className={"section help"} id={"how-we-help"}>
        <div className={"wrap"}>
          <p className={"section-tag"}>{"HOW WE HELP"}</p>
          <h2>
            {"From a clear strategy"}
            <br />
            {"to software that works."}
          </h2>
          <div className={"help-grid"}>
            <article>
              <h3>{"Plan the right modernization"}</h3>
              <p>{"Understand what’s slowing delivery before you decide what to rebuild, replace, or integrate."}</p>
              <a className={"text-cta"} href={"/services/it-consulting/"}>{"IT consulting"}</a>
            </article>
            <article>
              <h3>{"Build and improve your products"}</h3>
              <p>{"Create maintainable web, mobile, and enterprise software around real workflows."}</p>
              <a className={"text-cta"} href={"/services/software-development/"}>{"Software development"}</a>
            </article>
            <article>
              <h3>{"Make releases more predictable"}</h3>
              <p>{"Bring testing, observability, and security into your delivery process."}</p>
              <a className={"text-cta"} href={"/services/quality-engineering/"}>{"Quality engineering"}</a>
            </article>
            <article>
              <h3>{"Get more from your data"}</h3>
              <p>{"Build reliable pipelines and automate manual steps without losing oversight."}</p>
              <a className={"text-cta"} href={"/services/data-engineering/"}>{"Data engineering"}</a>
            </article>
          </div>
        </div>
      </section>
      <section className={"feature-strip"}>
        <div className={"wrap split"}>
          <div>
            <p className={"section-tag"}>{"AI & AUTOMATION"}</p>
            <h2>{"Make automation useful, not just impressive."}</h2>
            <p>{"Start with one workflow, put the right controls in place, and measure whether it helps your team."}</p>
            <a className={"button ghost"} href={"/services/ai-automation/"}>{"See our AI capabilities"}</a>
          </div>
          <div className={"feature-art"} aria-hidden={"true"}></div>
        </div>
      </section>
      <div id={"insights"}>
        <section className={"section "}>
          <div className={"wrap"}>
            <header className={"section-head"}>
              <p className={"eyebrow"}>
                <i></i>
                {"TRENDS AND INSIGHTS"}
              </p>
              <h2>{"Practical ideas for technology teams."}</h2>
            </header>
            <div className={"grid "}>
              <a className={"card article theme-0 article-text"} href={"/insights/future-of-enterprise-technology/"} data-article-category={"Enterprise Strategy"}>
                <div className={"article-body"}>
                  <div className={"meta"}>
                    {"Enterprise Strategy "}
                    <b>{"·"}</b>
                    {" 5 min read"}
                  </div>
                  <h3>{"The Future of Enterprise Technology: Composable, Resilient, and Human-Centric"}</h3>
                  <p>{"How modern enterprises are moving away from rigid monoliths toward modular architectures that adapt to change."}</p>
                  <span className={"card-more"}>{"Read article"}</span>
                </div>
              </a>
              <a className={"card article theme-1 article-text"} href={"/insights/modern-software-engineering/"} data-article-category={"Software Engineering"}>
                <div className={"article-body"}>
                  <div className={"meta"}>
                    {"Software Engineering "}
                    <b>{"·"}</b>
                    {" 6 min read"}
                  </div>
                  <h3>{"Modern Software Engineering: Balancing Velocity with Long-Term Maintainability"}</h3>
                  <p>{"Why clean architecture, automated quality gates, and developer experience are the true drivers of sustainable delivery speed."}</p>
                  <span className={"card-more"}>{"Read article"}</span>
                </div>
              </a>
              <a className={"card article theme-2 article-text"} href={"/insights/ai-driven-business-transformation/"} data-article-category={"AI & Automation"}>
                <div className={"article-body"}>
                  <div className={"meta"}>
                    {"AI & Automation "}
                    <b>{"·"}</b>
                    {" 5 min read"}
                  </div>
                  <h3>{"AI-Driven Business Transformation: Moving from Experimentation to Governed Value"}</h3>
                  <p>{"A practical framework for identifying high-impact AI use cases while maintaining data security and human oversight."}</p>
                  <span className={"card-more"}>{"Read article"}</span>
                </div>
              </a>
            </div>
            <div className={"section-action"}>
              <a className={"button outline"} href={"/insights/"}>{"View all insights"}</a>
            </div>
          </div>
        </section>
      </div>
      <section className={"tech-band"} id={"our-expertise"}>
        <div className={"wrap"}>
          <p className={"section-tag"}>{"OUR EXPERTISE"}</p>
          <h2>{"Tools we work with"}</h2>
          <p>{"Platforms and technologies across software, cloud, data and quality engineering."}</p>
          <ul>
            <li>{"React"}</li>
            <li>{"TypeScript"}</li>
            <li>{"AWS"}</li>
            <li>{"Azure"}</li>
            <li>{"Python"}</li>
            <li>{"PostgreSQL"}</li>
            <li>{"Playwright"}</li>
          </ul>
          <a className={"text-cta"} href={"/expertise/"}>{"Explore our technology stack"}</a>
        </div>
      </section>
      <section className={"section faq"} id={"faq"}>
        <div className={"wrap split"}>
          <div>
            <p className={"section-tag"}>{"FAQ"}</p>
            <h2>{"Questions about working with Zulu?"}</h2>
          </div>
          <div>
            <details className={"industry"}>
              <summary>{"Can Zulu modernize existing software?"}</summary>
              <div>
                <p>{"Yes. We can assess what’s working, identify the parts that are hard to change, and plan a phased modernization."}</p>
              </div>
            </details>
            <details className={"industry"}>
              <summary>{"Can we start with a smaller engagement?"}</summary>
              <div>
                <p>{"You can start the conversation with a focused need such as an architecture review, cloud assessment, or testing improvement."}</p>
              </div>
            </details>
            <details className={"industry"}>
              <summary>{"Does Zulu handle both development and testing?"}</summary>
              <div>
                <p>{"Yes. We offer software development and quality engineering, including test automation and API, integration, and performance testing."}</p>
              </div>
            </details>
            <details className={"industry"}>
              <summary>{"How do I start a conversation?"}</summary>
              <div>
                <p>{"Use the contact page and describe what you want to build or improve. A short outline of the problem, users, and timeline is enough to start."}</p>
              </div>
            </details>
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

export default function Header({ isContact, loginUrl }) {
  return (
    <>
      <header className={"site-header enterprise-header"}>
        <div className={"nav"}>
          <a href={"/"} className={"brand"} aria-label={"Zulu Technologies home"}>
            <img className={"nav-logo-dark"} src={"/zulu-assets/zulu-signature.svg"} alt={"Zulu Technologies"} width={"132"} height={"40"} />
            <img className={"nav-logo-light"} src={"/zulu-assets/zulu-logo.webp"} alt={""} width={"132"} height={"40"} />
          </a>
          <a className={"button nav-cta nav-contact"} href={"/contact/"} aria-current={isContact ? "page" : undefined}>{"Contact Us"}</a>
          <button className={"menu"} aria-expanded={"false"} aria-controls={"primary-nav"} hidden>{"Menu"}</button>
          <nav id={"primary-nav"} aria-label={"Main navigation"}>
            <details className={"mega"}>
              <summary>{"What we do"}</summary>
              <div className={"mega-panel"}>
                <div className={"mega-group"}>
                  <h2>{"Software & platforms"}</h2>
                  <a href={"/services/software-development/"}>{"Software Development"}</a>
                  <a href={"/services/digital-transformation/"}>{"Digital Transformation"}</a>
                  <a href={"/services/cloud-solutions/"}>{"Cloud Solutions"}</a>
                  <a href={"/services/quality-engineering/"}>{"Quality Engineering & Testing"}</a>
                  <a href={"/services/enterprise-applications/"}>{"Enterprise Application Solutions"}</a>
                </div>
                <div className={"mega-group"}>
                  <h2>{"Technology services"}</h2>
                  <a href={"/services/it-consulting/"}>{"IT Consulting"}</a>
                  <a href={"/services/it-staffing/"}>{"IT Staffing & Talent Solutions"}</a>
                  <a href={"/services/data-engineering/"}>{"Data Engineering & Analytics"}</a>
                  <a href={"/services/ai-automation/"}>{"Artificial Intelligence & Automation"}</a>
                  <a href={"/services/cybersecurity/"}>{"Cybersecurity"}</a>
                </div>
                <div className={"mega-group"}>
                  <h2>{"Industries"}</h2>
                  <a href={"/industries/"}>{"Explore industries"}</a>
                  <a href={"/industries/#banking-financial-services"}>{"Banking & Financial Services"}</a>
                  <a href={"/industries/#healthcare"}>{"Healthcare"}</a>
                  <a href={"/industries/#retail-ecommerce"}>{"Retail & E-commerce"}</a>
                  <a href={"/industries/#manufacturing"}>{"Manufacturing"}</a>
                  <a href={"/industries/#education"}>{"Education"}</a>
                  <a href={"/industries/#travel-hospitality"}>{"Travel & Hospitality"}</a>
                  <a href={"/industries/#information-technology"}>{"Information Technology"}</a>
                </div>
                <div className={"mega-group"}>
                  <h2>{"Explore Zulu"}</h2>
                  <a href={"/services/"}>{"All services"}</a>
                  <a href={"/expertise/"}>{"Our expertise"}</a>
                  <a href={"/contact/"}>{"Discuss a project"}</a>
                </div>
              </div>
            </details>
            <details className={"mega"}>
              <summary>{"Who we are"}</summary>
              <div className={"mega-panel"}>
                <div className={"mega-group"}>
                  <h2>{"Our company"}</h2>
                  <a href={"/about/"}>{"About Zulu"}</a>
                  <a href={"/#who-we-are"}>{"Our approach"}</a>
                </div>
                <div className={"mega-group"}>
                  <h2>{"Engineering at Zulu"}</h2>
                  <a href={"/expertise/"}>{"Technology expertise"}</a>
                  <a href={"/careers/"}>{"Careers"}</a>
                </div>
                <div className={"mega-group"}>
                  <h2>{"Get in touch"}</h2>
                  <a href={"/contact/"}>{"Contact our team"}</a>
                </div>
              </div>
            </details>
            <details className={"mega"}>
              <summary>{"Insights"}</summary>
              <div className={"mega-panel"}>
                <div className={"mega-group"}>
                  <h2>{"Explore insights"}</h2>
                  <a href={"/insights/"}>{"Insights library"}</a>
                  <a href={"/#insights"}>{"Featured on the homepage"}</a>
                </div>
                <div className={"mega-group"}>
                  <h2>{"Featured reading"}</h2>
                  <a href={"/insights/future-of-enterprise-technology/"}>{"The Future of Enterprise Technology: Composable, Resilient, and Human-Centric"}</a>
                  <a href={"/insights/modern-software-engineering/"}>{"Modern Software Engineering: Balancing Velocity with Long-Term Maintainability"}</a>
                  <a href={"/insights/ai-driven-business-transformation/"}>{"AI-Driven Business Transformation: Moving from Experimentation to Governed Value"}</a>
                </div>
              </div>
            </details>
            <a href={"/industries/"}>{"Industries"}</a>
            <a href={"/careers/"}>{"Careers"}</a>
          </nav>
          <button className={"search-open"} type={"button"} aria-label={"Search the website"} aria-haspopup={"dialog"}>
            <svg width={"21"} height={"21"} viewBox={"0 0 24 24"} fill={"none"} stroke={"currentColor"} strokeWidth={"1.7"} aria-hidden={"true"}>
              <circle cx={"10.5"} cy={"10.5"} r={"6.5"}></circle>
              <path d={"m16 16 4 4"}></path>
            </svg>
          </button>
          <a className={"button app-login"} href={loginUrl}>{"Login"}</a>
        </div>
      </header>
      <dialog className={"site-search"} aria-labelledby={"search-title"}>
        <div className={"search-top"}>
          <h2 id={"search-title"}>{"Explore Zulu"}</h2>
          <form method={"dialog"}>
            <button className={"search-close"} aria-label={"Close search"}>{"×"}</button>
          </form>
        </div>
        <label>
          {"Search services, industries, or insights"}
          <input type={"search"} placeholder={"Try cloud, healthcare, or automation"} data-site-query="" />
        </label>
        <p data-search-status="" role={"status"}></p>
        <ul data-site-results=""></ul>
      </dialog>
    </>
  );
}

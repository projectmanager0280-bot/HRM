export default function PageExpertise() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/site-expertise.webp)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Expertise"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"ENGINEERING EXPERTISE"}
          </p>
          <h1>{"The right tools for the job."}</h1>
          <p className={"lede"}>{"See the technologies behind our software, cloud, data, and quality engineering services."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"#technology-stack"}>{"Explore the technology stack"}</a>
          </div>
        </div>
      </section>
      <div id={"technology-stack"}>
        <section className={"section "}>
          <div className={"wrap"}>
            <header className={"section-head"}>
              <p className={"eyebrow"}>
                <i></i>
                {"TECHNOLOGY STACK"}
              </p>
              <h2>{"Engineering disciplines"}</h2>
              <p>{"We choose tools for the constraints of each project, not the other way around."}</p>
            </header>
            <div className={"grid "}>
              <div className={"card expertise-card"}>
                <h3>{"Frontend Engineering"}</h3>
                <p>{"Accessible, responsive, and high-performance user interfaces."}</p>
                <div className={"pills"}>
                  <span>{"React"}</span>
                  <span>{"TypeScript"}</span>
                  <span>{"Next.js"}</span>
                  <span>{"Tailwind CSS"}</span>
                  <span>{"HTML5 / CSS3"}</span>
                  <span>{"Framer Motion"}</span>
                </div>
              </div>
              <div className={"card expertise-card"}>
                <h3>{"Backend Engineering"}</h3>
                <p>{"Scalable APIs, microservices, and resilient business logic."}</p>
                <div className={"pills"}>
                  <span>{"Node.js"}</span>
                  <span>{"Python"}</span>
                  <span>{"Java"}</span>
                  <span>{".NET Core"}</span>
                  <span>{"Go"}</span>
                  <span>{"GraphQL / REST"}</span>
                </div>
              </div>
              <div className={"card expertise-card"}>
                <h3>{"Mobile Development"}</h3>
                <p>{"Cross-platform and native mobile experiences built for reliability."}</p>
                <div className={"pills"}>
                  <span>{"React Native"}</span>
                  <span>{"Flutter"}</span>
                  <span>{"iOS (Swift)"}</span>
                  <span>{"Android (Kotlin)"}</span>
                </div>
              </div>
              <div className={"card expertise-card"}>
                <h3>{"Cloud & DevOps"}</h3>
                <p>{"Automated infrastructure, container orchestration, and CI/CD."}</p>
                <div className={"pills"}>
                  <span>{"AWS"}</span>
                  <span>{"Microsoft Azure"}</span>
                  <span>{"Google Cloud"}</span>
                  <span>{"Docker"}</span>
                  <span>{"Kubernetes"}</span>
                  <span>{"Terraform"}</span>
                  <span>{"GitHub Actions"}</span>
                </div>
              </div>
              <div className={"card expertise-card"}>
                <h3>{"Databases"}</h3>
                <p>{"Relational, NoSQL, and analytical data stores."}</p>
                <div className={"pills"}>
                  <span>{"PostgreSQL"}</span>
                  <span>{"MySQL"}</span>
                  <span>{"MongoDB"}</span>
                  <span>{"Redis"}</span>
                  <span>{"SQL Server"}</span>
                  <span>{"DynamoDB"}</span>
                </div>
              </div>
              <div className={"card expertise-card"}>
                <h3>{"AI & Data"}</h3>
                <p>{"Data pipelines, warehousing, and governed AI integrations."}</p>
                <div className={"pills"}>
                  <span>{"Python"}</span>
                  <span>{"Apache Spark"}</span>
                  <span>{"Snowflake"}</span>
                  <span>{"BigQuery"}</span>
                  <span>{"Power BI"}</span>
                  <span>{"LLM APIs"}</span>
                </div>
              </div>
              <div className={"card expertise-card"}>
                <h3>{"Quality Assurance"}</h3>
                <p>{"Automated end-to-end, API, and performance testing."}</p>
                <div className={"pills"}>
                  <span>{"Playwright"}</span>
                  <span>{"Cypress"}</span>
                  <span>{"Selenium"}</span>
                  <span>{"JMeter"}</span>
                  <span>{"Postman"}</span>
                  <span>{"Jest"}</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
      <section className={"feature-detail section feature-reverse"}>
        <div className={"wrap"}>
          <div className={"feature-detail-copy"}>
            <p className={"section-tag"}>{"ENGINEERING PRACTICE"}</p>
            <h2>{"Quality is part of the build."}</h2>
            <p>{"Test core workflows early, choose checks that fit the risk, and keep quality visible through delivery."}</p>
            <div className={"actions"}>
              <a href={"/services/quality-engineering/"} className={"button outline"}>{"Explore quality engineering"}</a>
            </div>
          </div>
          <img src={"/zulu-assets/editorial-quality.webp"} width={"887"} height={"443"} alt={""} loading={"lazy"} className={"detail-photo"} />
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

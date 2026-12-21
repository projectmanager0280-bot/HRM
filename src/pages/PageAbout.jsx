export default function PageAbout() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/about-connect.svg)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"About"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"ABOUT ZULU"}
          </p>
          <h1>{"Technology should simplify complexity."}</h1>
          <p className={"lede"}>{"Zulu Technologies combines software development, cloud, testing, and consulting to help organizations modernize."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"#our-approach"}>{"See how we work"}</a>
          </div>
        </div>
      </section>
      <section className={"feature-detail section"}>
        <div className={"wrap"}>
          <div className={"feature-detail-copy"}>
            <p className={"section-tag"}>{"WHO WE ARE"}</p>
            <h2>{"Engineering with the people who use it in mind."}</h2>
            <p>{"We focus on the business problem first, then design and build systems to fit how the work actually gets done."}</p>
            <div className={"actions"}>
              <a href={"/services/"} className={"button outline"}>{"Explore our services"}</a>
            </div>
          </div>
          <img src={"/zulu-assets/editorial-strategy.webp"} width={"887"} height={"443"} alt={""} loading={"lazy"} className={"detail-photo"} />
        </div>
      </section>
      <div id={"our-approach"}>
        <section className={"section lavender"}>
          <div className={"wrap"}>
            <header className={"section-head"}>
              <p className={"eyebrow"}>
                <i></i>
                {"OUR APPROACH"}
              </p>
              <h2>{"A clear path from discovery to delivery."}</h2>
            </header>
            <div className={"process-grid"} data-process={"delivery"}>
              <article>
                <span className={"process-tag"}>{"DISCOVER"}</span>
                <h3>{"Understand the work"}</h3>
                <p>{"Map the people, processes, and systems the project needs to support."}</p>
              </article>
              <article>
                <span className={"process-tag"}>{"DESIGN"}</span>
                <h3>{"Choose a practical path"}</h3>
                <p>{"Decide what to keep, modernize, or replace and define how to validate the result."}</p>
              </article>
              <article>
                <span className={"process-tag"}>{"DELIVER"}</span>
                <h3>{"Build in stages"}</h3>
                <p>{"Ship in manageable increments, with testing and feedback as the work progresses."}</p>
              </article>
              <article>
                <span className={"process-tag"}>{"IMPROVE"}</span>
                <h3>{"Make the next step easier"}</h3>
                <p>{"Leave clear documentation and use what you learn after release to guide improvements."}</p>
              </article>
            </div>
          </div>
        </section>
      </div>
      <section className={"section company-info"} id={"company-information"}>
        <div className={"wrap"}>
          <p className={"section-tag"}>{"COMPANY INFORMATION"}</p>
          <h2>{"Registered details"}</h2>
          <dl>
            <div>
              <dt>{"Registered company name"}</dt>
              <dd>{"Zulu Technologies Pvt Ltd"}</dd>
            </div>
          </dl>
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

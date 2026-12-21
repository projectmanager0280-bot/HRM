export default function PageCareers() {
  return (
    <>
      <section className={"subhero photo-subhero"} style={{"--page-photo": "url(/zulu-assets/site-careers.webp)"}}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Careers"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"CAREERS"}
          </p>
          <h1>{"Build useful software. Keep learning."}</h1>
          <p className={"lede"}>{"Explore the kind of engineering work and collaboration that matter at Zulu Technologies."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/contact/?topic=careers"}>{"Connect about careers"}</a>
          </div>
        </div>
      </section>
      <section className={"section "}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"eyebrow"}>
              <i></i>
              {"LIFE AT ZULU"}
            </p>
            <h2>{"What we value"}</h2>
          </header>
          <div className={"process-grid"} data-process={"delivery"}>
            <article>
              <span className={"process-tag"}>{"COLLABORATE"}</span>
              <h3>{"Work across disciplines"}</h3>
              <p>{"Software, cloud, QA, and consulting bring different perspectives to the same problem."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"LEARN"}</span>
              <h3>{"Keep building your skills"}</h3>
              <p>{"Explore tools and practices that help teams write, test, and ship reliable software."}</p>
            </article>
            <article>
              <span className={"process-tag"}>{"SOLVE"}</span>
              <h3>{"Make something useful"}</h3>
              <p>{"Focus on reducing friction for the people who rely on the systems you build."}</p>
            </article>
          </div>
        </div>
      </section>
      <section className={"feature-detail section feature-reverse"}>
        <div className={"wrap"}>
          <div className={"feature-detail-copy"}>
            <p className={"section-tag"}>{"INTERESTED IN FUTURE ROLES?"}</p>
            <h2>{"Tell us what you like to build."}</h2>
            <p>{"Share the kind of work you’re interested in and a short summary of relevant projects or skills. No open roles are listed in this preview."}</p>
            <div className={"actions"}>
              <a href={"/contact/?topic=careers"} className={"button outline"}>{"Connect about careers"}</a>
            </div>
          </div>
          <img src={"/zulu-assets/editorial-mentor.webp"} width={"887"} height={"443"} alt={""} loading={"lazy"} className={"detail-photo"} />
        </div>
      </section>
    </>
  );
}

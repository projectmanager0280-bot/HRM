export default function PageTerms() {
  return (
    <>
      <section className={"subhero simple-subhero"}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Terms"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SITE INFORMATION"}
          </p>
          <h1>{"Terms & conditions"}</h1>
          <p className={"lede"}>{"Information for visitors to the Zulu Technologies website."}</p>
        </div>
      </section>
      <section className={"section"}>
        <div className={"wrap layout-index"}>
          <aside>
            <nav className={"page-index"} aria-label={"On this page"}>
              <a href={"#rights"} className={""}>{"Brand and content"}</a>
              <a href={"#information"} className={""}>{"Informational purpose"}</a>
              <a href={"#examples"} className={""}>{"Illustrative materials"}</a>
            </nav>
          </aside>
          <article className={"prose"}>
            <section className={"legal-block"} id={"rights"}>
              <h2>{"Brand and content"}</h2>
              <p>{"Zulu branding and trademarks are presented as part of this Zulu Technologies website preview."}</p>
            </section>
            <section className={"legal-block"} id={"information"}>
              <h2>{"Informational purpose"}</h2>
              <p>{"Site content is for general information and does not constitute a binding service agreement."}</p>
            </section>
            <section className={"legal-block"} id={"examples"}>
              <h2>{"Illustrative materials"}</h2>
              <p>{"Project scenarios describe possible engagements. They are not actual case studies, endorsements, or claims of client results."}</p>
            </section>
          </article>
        </div>
      </section>
    </>
  );
}

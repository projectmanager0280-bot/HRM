export default function PagePrivacyPolicy() {
  return (
    <>
      <section className={"subhero simple-subhero"}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Privacy policy"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"SITE INFORMATION"}
          </p>
          <h1>{"Privacy policy"}</h1>
          <p className={"lede"}>{"How the preview handles project briefs and the office map."}</p>
        </div>
      </section>
      <section className={"section"}>
        <div className={"wrap layout-index"}>
          <aside>
            <nav className={"page-index"} aria-label={"On this page"}>
              <a href={"#preview-form"} className={""}>{"Local project brief"}</a>
              <a href={"#maps"} className={""}>{"Google Maps"}</a>
            </nav>
          </aside>
          <article className={"prose"}>
            <section className={"legal-block"} id={"preview-form"}>
              <h2>{"Local project brief"}</h2>
              <p>{"The contact form creates a project brief in your browser. It does not send your entries to Zulu or save them on a server. If you download a copy, it is saved to your device. Do not enter passwords or sensitive records."}</p>
            </section>
            <section className={"legal-block"} id={"maps"}>
              <h2>{"Google Maps"}</h2>
              <p>{"The Contact Us page loads a map from Google Maps. Google receives the requests to display the map and when you open directions."}</p>
            </section>
          </article>
        </div>
      </section>
    </>
  );
}

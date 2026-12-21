export default function Page404() {
  return (
    <>
      <section className={"subhero simple-subhero"}>
        <div className={"wrap"}>
          <nav className={"breadcrumb"} aria-label={"Breadcrumb"}>
            <a href={"/"} className={""}>{"Home"}</a>
            <span aria-hidden={"true"}>{"/"}</span>
            <span aria-current={"page"}>{"Page not found"}</span>
          </nav>
          <p className={"eyebrow"}>
            <i></i>
            {"PAGE NOT FOUND"}
          </p>
          <h1>{"This page has moved or doesn’t exist."}</h1>
          <p className={"lede"}>{"You can return to the homepage, browse our services, or contact Zulu."}</p>
          <div className={"actions"}>
            <a className={"button primary"} href={"/"}>{"Return home"}</a>
            <a className={"button ghost"} href={"/services/"}>{"Browse services"}</a>
          </div>
        </div>
      </section>
      <section className={"section "}>
        <div className={"wrap"}>
          <header className={"section-head"}>
            <p className={"eyebrow"}>
              <i></i>
              {"KEEP EXPLORING"}
            </p>
            <h2>{"Find what you need"}</h2>
          </header>
          <div className={"grid "}>
            <a className={"card"} href={"/industries/"}>{"Industries"}</a>
            <a className={"card"} href={"/insights/"}>{"Insights"}</a>
            <a className={"card"} href={"/contact/"}>{"Contact"}</a>
          </div>
        </div>
      </section>
    </>
  );
}

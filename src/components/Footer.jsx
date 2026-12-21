export default function Footer() {
  return (
    <>
      <footer className={"footer directory-footer"}>
        <div className={"wrap"}>
          <div className={"foot-directory"}>
            <div>
              <a className={"brand"} href={"/"} aria-label={"Zulu Technologies home"}>
                <img src={"/zulu-assets/zulu-signature.svg"} width={"142"} height={"42"} alt={"Zulu Technologies"} />
              </a>
              <p>{"Software development, cloud, quality engineering, and technology consulting."}</p>
              <p className={"foot-address"}>
                {"BTM Layout 2nd Stage"}
                <br />
                {"Bengaluru, Karnataka 560076"}
              </p>
            </div>
            <div>
              <h2>{"What we do"}</h2>
              <ul>
                <li>
                  <a href={"/services/"} className={""}>{"All services"}</a>
                </li>
                <li>
                  <a href={"/services/software-development/"} className={""}>{"Software development"}</a>
                </li>
                <li>
                  <a href={"/services/cloud-solutions/"} className={""}>{"Cloud & DevOps"}</a>
                </li>
                <li>
                  <a href={"/services/quality-engineering/"} className={""}>{"Quality engineering"}</a>
                </li>
                <li>
                  <a href={"/services/it-staffing/"} className={""}>{"IT staffing"}</a>
                </li>
              </ul>
            </div>
            <div>
              <h2>{"Explore Zulu"}</h2>
              <ul>
                <li>
                  <a href={"/industries/"} className={""}>{"Industries"}</a>
                </li>
                <li>
                  <a href={"/expertise/"} className={""}>{"Engineering expertise"}</a>
                </li>
                <li>
                  <a href={"/insights/"} className={""}>{"Insights"}</a>
                </li>
                <li>
                  <a href={"/about/"} className={""}>{"About us"}</a>
                </li>
                <li>
                  <a href={"/careers/"} className={""}>{"Careers"}</a>
                </li>
              </ul>
            </div>
            <div>
              <h2>{"Visit & contact"}</h2>
              <ul>
                <li>
                  <a href={"/contact/"} className={""}>{"Contact Us"}</a>
                </li>
                <li>
                  <a href={"/contact/#contact-details"} className={""}>{"Bengaluru office and directions"}</a>
                </li>
                <li>
                  <a href={"/privacy-policy/"} className={""}>{"Privacy policy"}</a>
                </li>
                <li>
                  <a href={"/terms/"} className={""}>{"Terms & conditions"}</a>
                </li>
              </ul>
            </div>
          </div>
          <div className={"footer-low"}>
            <span>{"© Zulu Technologies"}</span>
            <a href={"#main"}>{"Back to top"}</a>
          </div>
        </div>
      </footer>
    </>
  );
}

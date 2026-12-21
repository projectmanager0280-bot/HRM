import ContactForm from "../components/ContactForm.jsx";

export default function PageContact() {
  return (
    <>
      <section className={"contact-landing"} id={"contact-details"}>
        <div className={"wrap contact-layout"}>
          <div className={"contact-copy"}>
            <p className={"section-tag"}>{"GET IN TOUCH"}</p>
            <h1>{"Contact Us"}</h1>
            <p>{"Visit our Bengaluru office or tell us what you’d like to build."}</p>
            <dl>
              <div>
                <dt>{"Office address"}</dt>
                <dd>
                  {"1065, 5th Cross, 18th Main Rd"}
                  <br />
                  {"BTM Layout 2nd Stage, Bengaluru"}
                  <br />
                  {"Karnataka 560076, India"}
                </dd>
              </div>
              <div>
                <dt>{"Directions"}</dt>
                <dd>
                  <a href={"https://www.google.com/maps/dir/?api=1&destination=1065%2C%205th%20Cross%2C%2018th%20Main%20Rd%2C%20BTM%20Layout%202nd%20Stage%2C%20Bengaluru%2C%20Karnataka%20560076%2C%20India"} rel={"noreferrer"}>{"Open in Google Maps"}</a>
                </dd>
              </div>
            </dl>
            <a className={"button outline"} href={"#project-brief"}>{"Start a project brief"}</a>
          </div>
          <div className={"map-shell"}>
            <iframe title={"Google Maps: Zulu Technologies office in Bengaluru"} src={"https://maps.google.com/maps?q=Zulu%20Technologies%20Pvt%20Ltd%2C%201065%2C%205th%20Cross%2C%2018th%20Main%20Rd%2C%20BTM%20Layout%202nd%20Stage%2C%20Bengaluru%2C%20Karnataka%20560076%2C%20India&z=17&output=embed"} width={"760"} height={"450"} referrerPolicy={"no-referrer"} allowFullScreen></iframe>
          </div>
        </div>
      </section>
      <ContactForm />
    </>
  );
}

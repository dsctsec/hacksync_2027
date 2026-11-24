import Image from "next/image";

export default function Footer() {
  return <footer className="hs-comic hs-footer">
    <div className="hs-closingPanel"><Image src="/doom_hero.png" alt="Doctor Doom on his throne in the halls of Latveria" fill sizes="100vw" /><div className="hs-closingCopy"><p className="hs-chapter">The next chapter is yours.</p><h2>BUILD.<br />INNOVATE.<br />CONQUER.</h2><a className="hs-inkButton" href="https://apply.devfolio.co" target="_blank" rel="noopener noreferrer">Apply with Devfolio</a></div><span className="hs-endCaption">To be continued…</span></div>
    <div className="hs-footerInfo"><div className="hs-footerBrand"><h3>HackSync 2.0</h3><p>A 24-hour hackathon bringing together the finest minds to build, innovate, and conquer the digital frontier.</p><div className="hs-organizer"><Image src="/gdg_tsec_logo.png" alt="" width={36} height={36} /><span>Powered by GDG TSEC</span></div></div>
      <nav aria-label="Footer navigation"><h4>Explore</h4>{[["Home", "#home"], ["About", "#about"], ["Domains", "#domains"], ["Timeline", "#timeline"], ["Sponsors", "#sponsors"], ["FAQ", "#faq"], ["Gallery", "#gallery"]].map(([name, href]) => <a href={href} key={name}>{name}</a>)}</nav>
      <nav aria-label="Contact and social links"><h4>Stay connected</h4><a href="https://www.instagram.com/gdg_tsec" target="_blank" rel="noopener noreferrer">Instagram</a><a href="https://www.linkedin.com/company/gdg-tsec/" target="_blank" rel="noopener noreferrer">LinkedIn</a><a href="https://chat.whatsapp.com/BsLBWWGIAcz379C9BSRuIM" target="_blank" rel="noopener noreferrer">WhatsApp</a><a href="mailto:dsctsec@gmail.com">Contact us</a></nav>
    </div><div className="hs-colophon"><span>© 2027 HackSync 2.0. All rights reserved.</span><span>Designed for HackSync 2.0</span></div>
  </footer>;
}

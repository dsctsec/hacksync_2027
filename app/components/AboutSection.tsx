import Image from "next/image";

export default function AboutSection() {
  return (
    <section id="about" className="hs-comic hs-origin" aria-labelledby="origin-title">
      <div className="hs-issueLine"><span>GDG TSEC presents</span><span>HackSync 2.0 / 2027</span><span>Mumbai, India</span></div>
      <div className="hs-originSpread">
        <header className="hs-originHeading">
          <p className="hs-chapter">The origin story</p>
          <h2 id="origin-title">MASTERS<br />OF CODE.</h2>
        </header>
        <div className="hs-originArt">
          <div className="hs-artFrame" aria-hidden="true" />
          <Image src="/gallary/Tony Star ( marvel).jpg" alt="Doctor Doom, armored in silver and cloaked in green, rising through shattered stone" fill sizes="(max-width: 700px) 100vw, 65vw" />
          <span className="hs-artCaption">Conquer the Doomsday.</span>
        </div>
        <div className="hs-originNarrative">
          <h3>One city. One challenge.<br />Your origin story.</h3>
          <p>HackSync 2.0 is an elite 24-hour hackathon hosted by <strong>GDG TSEC</strong> at Thadomal Shahani Engineering College, Bandra, Mumbai.</p>
          <p>We challenge daring developers, designers, and engineers to forge innovative solutions across AI, Web3, and Distributed Systems under the supreme dominion of technology.</p>
        </div>
        <div className="hs-duration"><strong>24</strong><span>HOURS</span></div>
        <div className="hs-eventDate"><span>22–23 JANUARY</span><strong>2027</strong><p>Thadomal Shahani Engineering College<br />Bandra, Mumbai</p></div>
      </div>
      <div className="hs-treasury">
        <div className="hs-treasuryTitle"><p className="hs-chapter">The spoils of invention</p><h3>THE<br />TREASURY.</h3><div className="hs-treasuryArt"><Image src="/doom_hero.png" alt="The throne room of Latveria" fill sizes="(max-width: 700px) 50vw, 40vw" /></div><p>Plus exclusive partner bounties, sponsored API credits, mentorship access, and developer swags.</p></div>
        <div className="hs-prizeWinner"><span>Winner — Each Domain</span><strong>₹15,000</strong><p>Awarded to the most visionary, technically rigorous, and impeccably executed project in each official track.</p></div>
        <div className="hs-prizeRunner"><span>Runner Up — Each Domain</span><strong>₹5,000</strong><p>Honoring outstanding architecture, innovative edge cases, and high-impact problem solving.</p></div>
        <div className="hs-prizeTotal"><span>Cumulative reward pool</span><strong>₹60,000+</strong></div>
      </div>
    </section>
  );
}

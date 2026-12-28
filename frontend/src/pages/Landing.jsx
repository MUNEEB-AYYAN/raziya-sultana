import { ArrowDown, ArrowUpRight, BookOpen, Clock3, GraduationCap, MapPin, MoonStar, Sun, UsersRound, FlaskConical, BookMarked, Sparkles } from 'lucide-react';

const programs = [
  { range: '1st to 7th', label: 'STANDARD', description: 'All Subjects with Strong Foundation', icon: BookMarked },
  { range: '8th to 10th', label: 'STANDARD', description: 'English · Marathi · Science · Mathematics', icon: FlaskConical },
];
const timings = [
  { title: 'Morning Batch', icon: Sun },
  { title: 'Afternoon Batch', icon: Clock3 },
  { title: 'Separate Batch for Girls', icon: UsersRound },
  { title: 'Evening Batch', icon: MoonStar },
];

export default function Landing() {
  return (
    <div className="landing-page">
      <header className="landing-nav">
        <a href="#home" className="landing-brand" aria-label="raziya-sultana Academy home">
          <img src="/raziya-sultana-emblem.jpg" alt="raziya-sultana Academy emblem" />
          <span><strong>raziya-sultana <i>ACADEMY</i></strong><small>ALL INDIA MERIT SEEKERS</small></span>
        </a>
        <a className="landing-nav-cta" href="#programs">Explore classes <ArrowUpRight size={16}/></a>
      </header>

      <main>
        <section className="landing-hero" id="home">
          <div className="hero-copy">
            <div className="landing-kicker"><Sparkles size={14}/> A PLACE TO GROW</div>
            <p className="hero-founder">JAVEED SIR MUDKHEDKAR’S</p>
            <h1>raziya-sultana <span>ACADEMY</span></h1>
            <p className="hero-tagline">ALL INDIA MERIT SEEKERS</p>
            <div className="hero-rule" />
            <p className="hero-message">Small steps today.<br/><em>Big futures tomorrow.</em></p>
            <p className="hero-experience">9+ YEARS OF TEACHING EXPERIENCE</p>
            <a className="hero-button" href="#programs">Discover our classes <ArrowDown size={17}/></a>
          </div>
          <div className="hero-emblem-wrap"><img src="/raziya-sultana-emblem.jpg" alt="All India Merit Seekers raziya-sultana Academy seal" /></div>
          <div className="hero-batch"><BookOpen size={34}/><span><small>ADMISSIONS ARE OPEN</small><strong>BATCH 2027–28</strong></span></div>
        </section>

        <section className="landing-section" id="programs">
          <div className="section-heading"><span>LEARNING PATHWAYS</span><h2>State Board &amp; CBSE</h2><p>English Medium <b>•</b> Semi-English Medium <b>•</b> Urdu Medium</p></div>
          <div className="program-grid">
            {programs.map(({range,label,description,icon:Icon}) => <article className="program-card" key={range}>
              <div className="program-card-head"><strong>{range}</strong><span>{label}</span></div>
              <div className="program-card-body"><div className="program-icon"><Icon size={36}/></div><p>{description}</p></div>
            </article>)}
          </div>
        </section>

        <section className="landing-section timing-section">
          <div className="section-heading"><span>FLEXIBLE LEARNING</span><h2>Batch timings</h2></div>
          <div className="timing-grid">{timings.map(({title,icon:Icon}) => <div className="timing-item" key={title}><Icon size={31}/><strong>{title}</strong></div>)}</div>
        </section>

        <section className="directors-section">
          <div className="director-card"><span>FOUNDER &amp; DIRECTOR</span><h3>M. JAVEED SIR<br/>MUDKHEDKAR</h3></div>
          <div className="director-divider" />
          <div className="director-card"><span>CO-FOUNDER &amp; DIRECTOR</span><h3>MAULANA MUHAMMAD<br/>RIZWANUDDIN NADWI SIR</h3></div>
        </section>

        <section className="address-panel">
          <div className="address-label"><MapPin size={30}/><strong>ADDRESS</strong></div>
          <p>In front of the main gate Anwar Ul Masajid,<br/>Near Madina Tul Uloom, Degloor Naka, Nanded.</p>
        </section>
      </main>

      <footer className="landing-footer">
        <div><strong>raziya-sultana ACADEMY</strong><span>ALL INDIA MERIT SEEKERS</span></div>
        <p>© {new Date().getFullYear()} raziya-sultana Academy. All rights reserved.</p>
        <a href="/login">Admin <ArrowUpRight size={14}/></a>
      </footer>
    </div>
  );
}

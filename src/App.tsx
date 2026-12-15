import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight, Code2,
  Cpu, Database, ExternalLink, Gamepad2, Github, Headphones, Instagram,
  Keyboard, Linkedin, Mail, MapPin, Menu, Monitor, Mouse, Send, X, Youtube,
} from "lucide-react";
import AdminApp from "@/pages/admin";
import { emptyPortfolioContent, explainFirebaseError, loadPortfolioContent, type PortfolioContent } from "@/lib/portfolio-content";
import { initSwarmLoader } from "@/lib/swarm-loader";

type Project = {
  number: string;
  title: string;
  category: string;
  description: string;
  image: string;
  tags: string[];
  featured?: boolean;
};

const PortfolioContext = createContext<PortfolioContent>(emptyPortfolioContent);
const usePortfolio = () => useContext(PortfolioContext);

function useMotion(root: { current: HTMLElement | null }, ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ autoRaf: false });
    let frame = 0;
    const raf = (time: number) => {
      // While the swarm loader owns the screen it drives programmatic scrolls
      // (page scan + tour), so Lenis must not fight it for the scroll position.
      if (!window.__swarmActive) lenis.raf(time);
      ScrollTrigger.update();
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    const context = gsap.context(() => {
      const heroReveals = gsap.utils.toArray<HTMLElement>(".hero-reveal");
      if (heroReveals.length > 0) {
        gsap.from(heroReveals, {
          y: 24,
          opacity: 0,
          duration: 1,
          stagger: 0.08,
          ease: "power3.out",
        });
      }

      gsap.utils.toArray<HTMLElement>(".reveal").forEach((element) => {
        gsap.fromTo(
          element,
          { y: 36, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 86%",
              once: true,
            },
          },
        );
      });

      gsap.to(".hero-parallax", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: {
          trigger: "#top",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(".game-grid", {
        backgroundPosition: "38px 38px",
        ease: "none",
        scrollTrigger: {
          trigger: ".game-grid",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
    }, root);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      context.revert();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [ready]);
}

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const links = [["about", "About"], ["work", "Work"], ["stack", "Stack"], ["gaming", "Gaming"], ["rig", "Rig"]];
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 42);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (id: string) => { setOpen(false); scrollToSection(id); };
  return (
    <header className={`site-nav fixed left-1/2 top-4 z-40 flex w-[calc(100%-2rem)] max-w-[1180px] -translate-x-1/2 items-center justify-between rounded-full border bg-[#100d14]/75 px-4 py-3 backdrop-blur-xl transition-all duration-500 md:top-6 md:px-5 ${scrolled ? "nav-scrolled" : "border-white/10"}`}>
      <button aria-label="Back to top" onClick={() => go("top")} className="display-font text-xl font-bold tracking-[-.14em] text-white md:text-2xl">ALI<span className="text-[#a77aff]">.</span></button>
      <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex">
        {links.map(([id, label]) => <button key={id} onClick={() => go(id)} className="eyebrow text-[#a9a3ad] transition-colors hover:text-white">{label}</button>)}
      </nav>
      <button onClick={() => go("contact")} className="hidden items-center gap-2 rounded-full bg-[#f4f0f8] px-4 py-2 text-[10px] font-bold uppercase tracking-[.08em] text-[#17111d] transition-transform hover:-translate-y-0.5 sm:flex">Let's talk <ArrowUpRight size={13} /></button>
      <button aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-full p-2 text-white sm:hidden">{open ? <X size={18} /> : <Menu size={18} />}</button>
      {open && <div className="absolute left-0 right-0 top-[calc(100%+8px)] rounded-3xl border border-white/10 bg-[#15111a]/95 p-3 shadow-2xl backdrop-blur-xl sm:hidden">
        {links.map(([id, label]) => <button key={id} onClick={() => go(id)} className="block w-full rounded-2xl px-4 py-3 text-left text-xs uppercase tracking-[.14em] text-[#c8c2ce] hover:bg-white/5 hover:text-white">{label}</button>)}
        <button onClick={() => go("contact")} className="mt-1 flex w-full items-center justify-between rounded-2xl bg-[#a77aff] px-4 py-3 text-left text-xs font-bold uppercase tracking-[.1em] text-[#160d20]">Let's talk <ArrowUpRight size={15} /></button>
      </div>}
    </header>
  );
}

function SectionHeading({ index, title, intro }: { index: string; title: ReactNode; intro?: string }) {
  return <div className="mb-14 flex flex-col justify-between gap-5 md:mb-20 md:flex-row md:items-end">
    <div><div className="section-kicker mb-5">{index} / 09</div><h2 className="section-title text-white">{title}</h2></div>
    {intro && <p className="max-w-[265px] text-sm leading-relaxed text-[#96919d] md:mb-2">{intro}</p>}
  </div>;
}

function Hero() {
  const { hero, site } = usePortfolio();
  return <section id="top" className="hero-poster">
    <div className="hero-paper-noise" aria-hidden="true" />
    <span className="hero-flower hero-flower-one" aria-hidden="true">✱</span>
    <span className="hero-flower hero-flower-two" aria-hidden="true">✱</span>
    <div className="hero-poster-topline">
      <span>{hero.topLine}</span>
      <span>{hero.locationLine || `${site.location} · ${site.year}`}</span>
    </div>
    <div className="hero-poster-stage">
      <div className="hero-poster-word hero-parallax" aria-hidden="true">{hero.word}</div>
      <div className="hero-poster-year">{hero.yearMark}</div>
      <div className="hero-poster-side-note">{hero.sideNote.map((line) => <div key={line}>{line}</div>)}</div>
      <div className="hero-poster-portrait">
        <div className="hero-poster-portrait-inner">
          {hero.portrait ? <img src={hero.portrait} alt={`${hero.name} wearing headphones at his microphone`} /> : null}
          <span>{hero.name.toUpperCase()} {hero.handle}</span>
        </div>
      </div>
      <div className="hero-poster-name">{hero.name} <span>{hero.handle}</span></div>
    </div>
    <div className="hero-poster-torn-edge" aria-hidden="true" />
    <div className="hero-poster-lime">
      <div className="hero-poster-lime-inner">
        <div className="hero-poster-card">
          {hero.portrait ? <img src={hero.portrait} alt="" /> : null}
          <span>{hero.name.toUpperCase()} / CREATOR</span>
        </div>
        <div className="hero-poster-bio">
          <div className="hero-script">{hero.bioTitle}</div>
          <p>{hero.bio}</p>
          <button onClick={() => scrollToSection("work")} className="hero-poster-button">View my work <ArrowDown size={15} /></button>
        </div>
        <div className="hero-poster-details">
          <div><span>Focus</span><strong>{hero.focus.map((line) => <div key={line}>{line}</div>)}</strong></div>
          <div><span>Stack</span><strong>{hero.stack.map((line) => <div key={line}>{line}</div>)}</strong></div>
          <div><span>Contact</span><strong>{hero.contact.map((line) => <div key={line}>{line}</div>)}</strong></div>
        </div>
      </div>
    </div>
    <div className="hero-poster-bottomline">
      <span>01 / 09</span>
      <span>FRONTEND · CREATOR · GAMER</span>
      <span>SCROLL TO EXPLORE ↓</span>
    </div>
  </section>;
}

function About() {
  const { about, hero, site } = usePortfolio();
  return <section id="about" className="section-pad relative">
    <SectionHeading index="02" title={<>About<br /><span className="text-white/30">me.</span></>} intro={about.intro} />
    <div className="grid gap-3 md:grid-cols-12">
      <article className="surface reveal rounded-[2rem] p-7 md:col-span-7 md:min-h-[360px] md:p-10"><div className="eyebrow mb-16 text-[#aa82eb]">{about.shortLabel}</div><p className="max-w-[570px] text-2xl font-medium leading-[1.1] tracking-[-.04em] text-white md:text-4xl">{about.statement} <span className="text-[#aa82eb]">{about.highlight}</span> — one considered interface at a time.</p><p className="mt-8 max-w-[490px] text-sm leading-relaxed text-[#9d97a5]">{about.body}</p></article>
      <article className="surface reveal rounded-[2rem] p-7 md:col-span-5 md:p-10"><div className="eyebrow mb-10">{about.profileLabel}</div><div className="space-y-5 text-sm"><div className="flex justify-between border-b border-white/10 pb-4"><span className="text-[#8c8792]">Name</span><span>{hero.name}</span></div><div className="flex justify-between border-b border-white/10 pb-4"><span className="text-[#8c8792]">Handle</span><span className="text-[#bd9df6]">{site.handle}</span></div><div className="flex justify-between border-b border-white/10 pb-4"><span className="text-[#8c8792]">Based in</span><span>{site.location}</span></div><div className="flex justify-between pb-2"><span className="text-[#8c8792]">Currently</span><span className="text-right">{about.currently.map((line) => <div key={line}>{line}</div>)}</span></div></div><div className="mt-8 flex items-center gap-2 text-xs text-[#aaa4b0]"><MapPin size={14} className="text-[#a77aff]" /> Somewhere between Karachi & the cloud</div></article>
      <article className="surface reveal relative overflow-hidden rounded-[2rem] p-7 md:col-span-4"><div className="eyebrow text-[#aa82eb]">{about.outsideLabel}</div><div className="absolute right-6 top-6 text-6xl text-white/[.06]">+</div><h3 className="display-font mt-20 text-4xl font-semibold leading-[.86] uppercase">{about.outsideTitle[0]}<br /><span className="text-[#aa82eb]">{about.outsideTitle[1]}</span></h3><p className="mt-7 text-sm leading-relaxed text-[#99939f]">{about.outsideCopy}</p></article>
      <article className="game-grid reveal rounded-[2rem] border border-[#a77aff]/30 bg-[#17111f] p-7 md:col-span-8 md:p-10"><div className="flex items-start justify-between"><div className="eyebrow text-[#c3a7f3]">{about.gameLabel}</div><span className="mono text-xs text-[#a77aff]">02:17:44</span></div><div className="mt-20 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><h3 className="display-font text-5xl font-semibold uppercase leading-[.82] tracking-[-.09em] md:text-7xl">{about.gameTitle[0]}<br /><span className="text-white/30">{about.gameTitle[1]}</span></h3><p className="max-w-[230px] text-sm leading-relaxed text-[#9f97a8]">{about.gameCopy}</p></div></article>
    </div>
  </section>;
}

function Services() {
  const { services, servicesIntro } = usePortfolio();
  return <section id="services" className="section-pad pt-0"><SectionHeading index="03" title={<>What<br /><span className="text-[#aa82eb]">I do.</span></>} intro={servicesIntro} /><div className="grid gap-3 md:grid-cols-2">{services.map(({ number, title, copy }) => <article key={number} className="surface reveal group rounded-[2rem] p-7 transition-transform duration-500 hover:-translate-y-1 md:min-h-[250px] md:p-9"><div className="flex items-start justify-between"><span className="mono text-xs text-[#a77aff]">{number}</span><Code2 size={25} strokeWidth={1.5} className="text-[#c9afd9] transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110 group-hover:text-[#b694ff]" /></div><div className="mt-20 flex items-end justify-between gap-5"><div><h3 className="display-font text-2xl font-semibold uppercase leading-[.9] tracking-[-.06em] text-white md:text-3xl">{title}</h3><p className="mt-3 max-w-[290px] text-sm leading-relaxed text-[#958e9e]">{copy}</p></div><ArrowUpRight size={20} className="magnetic-arrow shrink-0 text-[#a77aff]" /></div></article>)}</div></section>;
}

/** Projects shown per page in the Selected work grid. */
const WORK_PAGE_SIZE = 3;

/**
 * Bento layout for one page of project cards: a wide (7/12) + narrow (5/12)
 * pair on top and a full-width banner card below. Remainder pages adapt
 * automatically — 2 cards split 7/5, and a lone card takes the full width.
 */
function workCardLayout(index: number, count: number) {
  if (count === 1) return "md:col-span-12 md:min-h-[380px]";
  if (index === 2) return "md:col-span-12 md:min-h-[340px]";
  return index === 0 ? "md:col-span-7 md:min-h-[400px]" : "md:col-span-5 md:min-h-[400px]";
}

function Work({ onProject }: { onProject: (project: Project) => void }) {
  const { projects, workIntro } = usePortfolio();
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(projects.length / WORK_PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const start = currentPage * WORK_PAGE_SIZE;
  const pageProjects = projects.slice(start, start + WORK_PAGE_SIZE);
  const goToPage = (next: number) => {
    setPage(Math.max(0, Math.min(next, pageCount - 1)));
    scrollToSection("work");
  };
  return <section id="work" className="section-pad pt-0"><SectionHeading index="04" title={<>Selected<br /><span className="text-white/30">work.</span></>} intro={workIntro} />
    <div className="grid gap-3 md:grid-cols-12">
      {pageProjects.map((project, index) => <ProjectCard key={`${currentPage}-${project.number || project.title}`} project={project} onClick={onProject} className={workCardLayout(index, pageProjects.length)} enterIndex={index} />)}
    </div>
    {pageCount > 1 && <nav className="work-pagination" aria-label="Selected work pages">
      <button type="button" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 0} aria-label="Previous projects page"><ArrowLeft size={14} /> Prev</button>
      {Array.from({ length: pageCount }, (_, index) => <button key={index} type="button" className={index === currentPage ? "is-active" : ""} aria-current={index === currentPage ? "page" : undefined} aria-label={`Go to projects page ${index + 1}`} onClick={() => goToPage(index)}>{String(index + 1).padStart(2, "0")}</button>)}
      <button type="button" onClick={() => goToPage(currentPage + 1)} disabled={currentPage >= pageCount - 1} aria-label="Next projects page">Next <ArrowRight size={14} /></button>
      <span className="work-pagination-count">{String(start + 1).padStart(2, "0")}–{String(start + pageProjects.length).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
    </nav>}
  </section>;
}

function ProjectCard({ project, onClick, className = "", enterIndex = 0 }: { project: Project; onClick: (project: Project) => void; className?: string; enterIndex?: number }) {
  // Cards animate in with a self-contained CSS animation (replayed per page
  // change via the key on <ProjectCard>) instead of the ScrollTrigger-driven
  // .reveal class, which only registers elements present at mount time.
  const enterStyle = { "--enter-index": enterIndex } as CSSProperties;
  return <button onClick={() => onClick(project)} style={enterStyle} className={`project-card surface card-enter group relative min-h-[300px] overflow-hidden rounded-[2rem] text-left ${className}`} aria-label={`View details for ${project.title}`}>
    <img src={project.image} alt="" className="project-image absolute inset-0 h-full w-full object-cover opacity-65" /><div className="absolute inset-0 bg-gradient-to-t from-[#09070c] via-[#09070c]/40 to-transparent" /><div className="relative flex h-full min-h-[300px] flex-col justify-between p-6 md:p-8"><div className="flex items-start justify-between"><span className="mono text-xs text-[#c1a0f7]">{project.number}</span><span className="rounded-full border border-white/15 px-3 py-1 eyebrow text-white/70">{project.category}</span></div><div><div className="flex items-end justify-between gap-5"><div><h3 className="display-font text-3xl font-semibold uppercase leading-[.85] tracking-[-.07em] text-white md:text-5xl">{project.title}</h3><div className="mt-4 flex flex-wrap gap-2">{project.tags.map((tag) => <span key={tag} className="rounded-full bg-white/10 px-2.5 py-1 text-[9px] uppercase tracking-[.08em] text-white/75">{tag}</span>)}</div></div><ArrowUpRight size={22} className="magnetic-arrow shrink-0 text-[#c5a8ff]" /></div></div></div>
  </button>;
}

function Stack() {
  const { stack } = usePortfolio();
  return <section id="stack" className="section-pad overflow-hidden pt-0"><SectionHeading index="05" title={<>My<br /><span className="text-[#aa82eb]">stack.</span></>} intro="The tools change. The curiosity stays." /><div className="relative overflow-hidden border-y border-white/10 py-5"><div className="marquee-track flex w-max gap-3">{[...stack, ...stack].map(([name, category], i) => <div key={`${name}-${i}`} className="flex items-center gap-4 rounded-full border border-white/10 bg-[#121016] px-5 py-3"><span className="h-2 w-2 rounded-full bg-[#a77aff]" /><span className="text-sm font-semibold text-white">{name}</span><span className="mono text-[9px] text-[#77717d]">{category}</span></div>)}</div></div><div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">{stack.map(([name, category]) => <div key={name} className="surface reveal group rounded-2xl p-4 transition-transform hover:-translate-y-1"><div className="mb-7 flex h-8 w-8 items-center justify-center rounded-lg bg-[#a77aff]/10 text-[#c5a8ff]"><Code2 size={16} /></div><div className="text-sm font-semibold text-[#e4dfea] transition-colors group-hover:text-white">{name}</div><div className="mt-1 mono text-[9px] text-[#77717d]">{category}</div></div>)}</div></section>;
}

function Gaming() {
  const { gaming } = usePortfolio();
  return <section id="gaming" className="section-pad relative overflow-hidden pt-0"><SectionHeading index="06" title={<>When I'm not<br /><span className="text-[#aa82eb]">coding...</span></>} intro={gaming.intro} /><div className="grid gap-3 md:grid-cols-12"><article className="game-grid surface reveal relative min-h-[480px] overflow-hidden rounded-[2rem] bg-[#130d1b] p-7 md:col-span-8 md:p-10"><div className="absolute right-[-5%] top-[8%] font-black leading-[.7] tracking-[-.14em] text-[clamp(8rem,21vw,20rem)] text-[#a77aff]/10">GG</div><div className="relative flex h-full min-h-[420px] flex-col justify-between"><div className="flex justify-between"><span className="eyebrow text-[#c5a8ff]">{gaming.label}</span><Gamepad2 size={23} className="text-[#a77aff]" /></div><div><div className="eyebrow mb-5">{gaming.currentLabel}</div><h3 className="display-font text-6xl font-semibold uppercase leading-[.76] tracking-[-.1em] text-white md:text-9xl">{gaming.title[0]}<br /><span className="text-[#a77aff]">{gaming.title[1]}</span></h3><p className="mt-7 max-w-[320px] text-sm leading-relaxed text-[#99919f]">{gaming.copy}</p></div></div></article><div className="grid gap-3 md:col-span-4"><article className="surface reveal flex min-h-[210px] flex-col justify-between rounded-[2rem] p-7"><div className="flex justify-between"><span className="eyebrow">01 / favourite</span><span className="mono text-xs text-[#a77aff]">FPS</span></div><h3 className="display-font text-4xl uppercase leading-[.8] tracking-[-.08em]">{gaming.favourite}<br /><span className="text-white/30">after dark.</span></h3></article><article className="surface reveal flex min-h-[210px] flex-col justify-between rounded-[2rem] bg-[#1d1528] p-7"><div className="flex justify-between"><span className="eyebrow text-[#c5a8ff]">02 / ritual</span><span className="mono text-xs text-[#a77aff]">∞</span></div><h3 className="display-font text-4xl uppercase leading-[.8] tracking-[-.08em]">{gaming.ritual}<br /><span className="text-[#a77aff]">on.</span></h3></article></div></div></section>;
}

function Rig() {
  const { rig, rigItems } = usePortfolio();
  const icons = [Cpu, Cpu, Database, Cpu, Monitor, Keyboard, Mouse, Headphones];
  return <section id="rig" className="section-pad pt-0"><SectionHeading index="07" title={<>My<br /><span className="text-white/30">rig.</span></>} intro={rig.intro} /><div className="grid gap-3 md:grid-cols-12"><div className="surface reveal relative min-h-[430px] overflow-hidden rounded-[2rem] bg-[#121015] p-7 md:col-span-7 md:p-10"><div className="absolute inset-0 bg-[radial-gradient(circle_at_60%_45%,rgba(136,88,205,.17),transparent_32%)]" /><div className="relative flex h-full flex-col justify-between"><div className="flex items-center justify-between"><span className="eyebrow text-[#bda0f0]">Desk / 01—01</span><span className="flex items-center gap-2 mono text-[10px] text-[#756f7b]"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online</span></div><div className="flex items-end justify-between"><div><div className="display-font text-7xl font-semibold uppercase leading-[.75] tracking-[-.11em] text-white md:text-[9rem]">{rig.title[0]}<br /><span className="text-[#a77aff]">{rig.title[1]}</span></div><p className="mt-7 max-w-[280px] text-sm leading-relaxed text-[#97909d]">{rig.copy}</p></div><div className="hidden text-right eyebrow text-[#746c7b] sm:block">EST. 2023<br />ALWAYS TUNED</div></div></div></div><div className="grid grid-cols-2 gap-3 md:col-span-5">{rigItems.map(([name, value], i) => { const Icon = icons[i] ?? Cpu; return <article key={name} className="surface reveal rounded-2xl p-5"><Icon size={18} strokeWidth={1.5} className="mb-7 text-[#b694ff]" /><div className="eyebrow">{name}</div><div className="mt-2 text-sm font-semibold text-white">{value}</div></article>; })}</div></div></section>;
}

function Socials() {
  const { socials, socialsIntro } = usePortfolio();
  const socialIcons = { Instagram, YouTube: Youtube, GitHub: Github, LinkedIn: Linkedin };
  return <section id="socials" className="section-pad pt-0"><SectionHeading index="08" title={<>Follow the<br /><span className="text-white/30">journey.</span></>} intro={socialsIntro} /><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{socials.map(({ name, handle, href }) => { const Icon = socialIcons[name as keyof typeof socialIcons] ?? ExternalLink; return <a key={name} href={href} target="_blank" rel="noreferrer" className="surface reveal group rounded-[2rem] p-6 transition-transform hover:-translate-y-1"><div className="flex items-start justify-between"><Icon size={22} strokeWidth={1.5} className="text-[#b694ff]" /><ArrowUpRight size={17} className="magnetic-arrow text-[#77717d] group-hover:text-[#c5a8ff]" /></div><div className="mt-16"><div className="display-font text-3xl font-semibold uppercase leading-[.85] text-white">{name}</div><div className="mt-3 text-sm text-[#8e8796]">{handle}</div></div></a>; })}</div></section>;
}

function Contact() {
  const { contact, site } = usePortfolio();
  const [sent, setSent] = useState(false);
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    if (!event.currentTarget.checkValidity()) return;
    setSent(true);
  };
  return <section id="contact" className="section-pad pt-0"><div className="relative overflow-hidden rounded-[2rem] border border-[#a77aff]/25 bg-[radial-gradient(circle_at_85%_15%,rgba(128,77,207,.3),transparent_33%),#110c16] p-7 md:p-12 lg:p-16"><div className="absolute right-[-80px] top-[-100px] h-[360px] w-[360px] rounded-full border border-[#a77aff]/20" /><div className="relative grid gap-14 lg:grid-cols-2 lg:gap-20"><div><div className="section-kicker mb-6 text-[#c2a4f5]">{contact.kicker}</div><h2 className="display-font max-w-[720px] text-[clamp(4rem,8vw,8.5rem)] font-bold uppercase leading-[.76] tracking-[-.11em] text-white">{contact.title[0]}<br /><span className="text-[#aa82eb]">{contact.title[1]}</span><br />{contact.title[2]}</h2><p className="mt-8 max-w-[360px] text-sm leading-relaxed text-[#a69cab]">{contact.copy}</p><a href={`mailto:${site.email}`} className="mt-8 inline-flex items-center gap-3 text-sm text-white underline decoration-[#a77aff] underline-offset-8 hover:text-[#c5a8ff]"><Mail size={16} /> {site.email}</a></div><form action={`https://formsubmit.co/${site.email}`} method="POST" onSubmit={handleSubmit} className="flex flex-col justify-end gap-3"><input type="hidden" name="_subject" value="New portfolio inquiry" /><input type="hidden" name="_template" value="table" /><input type="hidden" name="_captcha" value="true" /><label className="sr-only" htmlFor="contact-name">Name</label><input id="contact-name" name="name" required placeholder="YOUR NAME" className="rounded-2xl border border-white/15 bg-white/[.05] px-5 py-4 text-xs uppercase tracking-[.12em] text-white placeholder:text-[#716a78] transition-colors focus:border-[#a77aff] focus:outline-none" /><label className="sr-only" htmlFor="contact-email">Email</label><input id="contact-email" name="email" type="email" required placeholder="YOUR EMAIL" className="rounded-2xl border border-white/15 bg-white/[.05] px-5 py-4 text-xs uppercase tracking-[.12em] text-white placeholder:text-[#716a78] transition-colors focus:border-[#a77aff] focus:outline-none" /><label className="sr-only" htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" required rows={5} placeholder="A FEW WORDS ABOUT THE IDEA..." className="resize-none rounded-2xl border border-white/15 bg-white/[.05] px-5 py-4 text-xs uppercase tracking-[.12em] text-white placeholder:text-[#716a78] transition-colors focus:border-[#a77aff] focus:outline-none" />{sent ? <div role="status" className="flex items-center gap-2 rounded-full bg-[#a77aff] px-5 py-4 text-xs font-bold uppercase tracking-[.08em] text-[#160d20]"><Check size={16} /> Message ready — I'll be in touch.</div> : <button type="submit" className="group flex items-center justify-between rounded-full bg-[#f5f1f8] px-6 py-4 text-xs font-bold uppercase tracking-[.1em] text-[#160d20] transition-transform hover:-translate-y-0.5">Send message <Send size={16} className="transition-transform group-hover:translate-x-1" /></button>}</form></div></div></section>;
}

function Footer() {
  const { site } = usePortfolio();
  return <footer className="border-t border-white/10 px-5 py-8 md:px-[5vw]"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><div className="display-font text-3xl font-bold tracking-[-.12em] text-white">ALI<span className="text-[#a77aff]">.</span></div><div className="mt-3 eyebrow">Frontend developer / creator / gamer</div></div><div className="flex flex-col gap-2 text-left md:text-right"><div className="mono text-[10px] text-[#8b8491]">{site.handle}</div><div className="mono text-[10px] text-[#5f5966]">© {site.year} — Built with React, curiosity & late nights.</div></div></div></footer>;
}

function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onClose]);
  return <div className="project-modal fixed inset-0 z-50 flex items-center justify-center bg-[#08060b]/85 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="project-title" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><div className="relative max-h-[90vh] w-full max-w-[800px] overflow-auto rounded-[2rem] border border-white/15 bg-[#17121c] shadow-2xl"><button onClick={onClose} aria-label="Close project details" className="absolute right-4 top-4 z-10 rounded-full border border-white/15 bg-[#17121c]/80 p-2 text-white hover:bg-[#a77aff] hover:text-[#160d20]"><X size={18} /></button><div className="grid md:grid-cols-2"><div className="min-h-[250px]"><img src={project.image} alt="" className="h-full min-h-[250px] w-full object-cover" /></div><div className="p-7 md:p-9"><div className="mono text-xs text-[#b694ff]">{project.number} / {project.category}</div><h2 id="project-title" className="display-font mt-10 text-5xl font-semibold uppercase leading-[.8] tracking-[-.1em] text-white">{project.title}</h2><p className="mt-7 text-sm leading-relaxed text-[#a49ba9]">{project.description}</p><div className="mt-8 flex flex-wrap gap-2">{project.tags.map((tag) => <span key={tag} className="rounded-full border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[.08em] text-[#d7cce0]">{tag}</span>)}</div><button onClick={onClose} className="mt-10 flex items-center gap-2 text-xs font-bold uppercase tracking-[.1em] text-white hover:text-[#c5a8ff]">Close details <ChevronRight size={14} /></button></div></div></div></div>;
}

function Home() {
  const [project, setProject] = useState<Project | null>(null);
  // Content is null until the first Firestore read resolves — the site never
  // renders placeholder/demo text, only real Firebase data (or the empty
  // skeleton when the /admin editor has not been filled in yet).
  const [content, setContent] = useState<PortfolioContent | null>(null);
  const closeProject = () => setProject(null);
  const root = useRef<HTMLDivElement>(null);
  const swarmStarted = useRef(false);
  useMotion(root, Boolean(content));
  useEffect(() => {
    let active = true;
    loadPortfolioContent()
      .then((nextContent) => {
        if (active) setContent(nextContent);
      })
      .catch((reason) => {
        console.warn(explainFirebaseError(reason, "load portfolio content"), reason);
        if (active) setContent(emptyPortfolioContent);
      });
    return () => { active = false; };
  }, []);
  // The swarm rebuild animates the real page, so it starts only after the
  // Firebase content is on screen — never over an empty shell.
  useEffect(() => {
    if (!content || swarmStarted.current) return;
    swarmStarted.current = true;
    initSwarmLoader();
  }, [content]);
  if (!content) return <div className="boot-screen" aria-busy="true" aria-label="Loading portfolio content from Firebase" />;
  return <PortfolioContext.Provider value={content}><div ref={root} className="site-shell paper-theme"><Nav /><main><Hero /><About /><Services /><Work onProject={setProject} /><Stack /><Gaming /><Rig /><Socials /><Contact /></main><Footer />{project && <ProjectModal project={project} onClose={closeProject} />}</div></PortfolioContext.Provider>;
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "");
  const isAdminRoute = path === "/admin" || path.endsWith("/admin") || path.endsWith("/admin/login");
  return isAdminRoute ? <AdminApp /> : <Home />;
}
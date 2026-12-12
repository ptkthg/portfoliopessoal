import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowUpRight, Mail, Menu, X } from 'lucide-react';
import { navItems, portfolioData as data } from './data/portfolioData';
import { projectsFor } from './projectNavigation';
import './editorial.css';

const asset = '/assets/';
const sectionIds = navItems.map(({ id }) => id);
const mobileQuery = '(max-width: 1100px)';

function Heading({ children, intro }) {
  return <div className="section-heading"><h2>{children}<b aria-hidden="true" /></h2>{intro && <p>{intro}</p>}</div>;
}

function Action({ href, children, outline = false }) {
  return <a className={outline ? 'action outline' : 'action'} href={href}>{children}<ArrowUpRight size={16} aria-hidden="true" /></a>;
}

// Marca como ativa a seção que cruza uma faixa fina no alto da tela.
function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
    }, { rootMargin: '-35% 0px -60% 0px' });
    for (const id of ids) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

// O React monta a página depois que o navegador já procurou a âncora; este efeito posiciona a tela.
// Abre já na seção do link e reposiciona quando as fontes terminam de carregar,
// porque a troca de fonte muda as alturas acima do destino. Para se a pessoa rolar.
function useInitialAnchor() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return undefined;
    let cancelled = false;
    const go = () => { if (!cancelled) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); };
    const stop = () => { cancelled = true; };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach((name) => window.addEventListener(name, stop, { once: true, passive: true }));
    go();
    document.fonts?.ready.then(go);
    window.addEventListener('load', go, { once: true });
    return () => { cancelled = true; events.forEach((name) => window.removeEventListener(name, stop)); window.removeEventListener('load', go); };
  }, []);
}

function Header({ active }) {
  const [open, setOpen] = useState(false);
  const navRef = useRef(null);
  const toggleRef = useRef(null);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    navRef.current?.querySelector('a')?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') { setOpen(false); toggleRef.current?.focus(); return; }
      if (event.key !== 'Tab') return;
      const first = navRef.current?.querySelector('a');
      const last = toggleRef.current;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown); };
  }, [open]);

  useEffect(() => {
    const media = window.matchMedia(mobileQuery);
    const closeOnDesktop = () => { if (!media.matches) setOpen(false); };
    media.addEventListener('change', closeOnDesktop);
    return () => media.removeEventListener('change', closeOnDesktop);
  }, []);

  return <header className="site-header"><div className="header-inner">
    <a className="wordmark" href="#hero" onClick={close}><span className="wordmark-mark" aria-hidden="true" />PATRICK SANTOS</a>
    <nav ref={navRef} className={open ? 'site-nav is-open' : 'site-nav'} id="main-navigation" aria-label="Navegação principal">
      {navItems.map(({ id, label }) => <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={close}>{label}</a>)}
      <a className="nav-resume" href={data.person.resumePath} target="_blank" rel="noreferrer" onClick={close}>Currículo <ArrowUpRight size={16} aria-hidden="true" /></a>
    </nav>
    <a className="resume-link" href={data.person.resumePath} target="_blank" rel="noreferrer">Currículo <ArrowUpRight size={16} aria-hidden="true" /></a>
    <button ref={toggleRef} className="menu-toggle" type="button" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-controls="main-navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
  </div></header>;
}

function Photo({ src, alt, className = '' }) {
  return <figure className={'editorial-photo ' + className}><img src={src} alt={alt} loading="lazy" decoding="async" /></figure>;
}

function Hero() {
  return <section className="hero section-shell" id="hero"><div className="hero-image" aria-hidden="true" /><div className="hero-grid" aria-hidden="true" /><div className="page-width hero-inner">
    <div className="hero-copy"><h1>PATRICK<br />SANTOS<span>.</span></h1><p className="hero-role">DETECÇÃO · RESPOSTA A INCIDENTES · SECURITY ENGINEERING</p><p className="hero-description">Dois anos em resposta a incidentes e identidade. Hoje construo detecções, ferramentas de DFIR e infraestrutura segura como código, com teste no CI.</p><dl className="hero-stats">{data.heroStats.map(({ value, label }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><div className="hero-actions"><Action href="#projetos">Ver projetos</Action><Action href="#estudo-de-caso" outline>Ler estudo de caso</Action></div></div>
  </div><a className="scroll-cue" href="#projetos">PROJETOS <ArrowDownRight size={14} aria-hidden="true" /></a></section>;
}

const liveHref = (project) => (project.livePaused ? null : project.liveUrl);
const statusLabel = (project) => (project.livePaused ? 'DEMO PAUSADA' : project.liveUrl ? 'NO AR' : 'REPOSITÓRIO');
const displayTitle = (project) => (project.title === 'Statecraft' ? 'Statecraft Cyber' : project.title);

// A capa dos destaques e os detalhes mostram a interface ou o diagrama real do projeto.
const projectCaptures = {
  'IOC Enricher': '/assets/project-ioc.png',
  Perito: '/assets/project-perito.png',
  Hookshade: '/assets/project-hookshade.png',
  Statecraft: '/assets/project-statecraft.jpg',
  'Terraform GitHub Seguro': '/evidences/terraform_github_seguro.svg',
  'KQL Detection as Code': '/evidences/kql_detection_as_code.svg',
};
// Diagramas não são capturas de tela: o texto alternativo descreve o que o desenho mostra.
const projectDiagramAlts = {
  'Terraform GitHub Seguro': 'Diagrama: o mapa de repositórios passa pelo módulo repositorio-seguro, que cria cinco recursos de proteção, enquanto o CI valida o código sem token',
  Perito: 'Console do Perito na visão geral de um caso fictício: resumo do incidente com cada frase marcada como comprovada, suposição ou sem dados',
  Hookshade: 'Resultado de uma análise fictícia no Hookshade: índice 65 de 100, severidade alta, e a lista de achados com a evidência de cada um, como a URL exibida diferente da real e o DMARC fail',
  'KQL Detection as Code': 'Diagrama: detecção em YAML, fixtures sintéticos e schema oficial viram um datatable executado no emulador Kusto; o positivo precisa disparar, o negativo não, e o CI gera a documentação',
};

const projectSummaries = {
  Perito: 'Junta evidências de 7 ferramentas numa timeline única, com custódia SHA-256 e ATT&CK, até o relatório executivo.',
  Hookshade: 'Triagem de phishing que explica o índice de risco com a evidência e a regra por trás de cada ponto.',
  'SecIdentity AI': 'Automatiza atendimento ITSM e controle de acessos privilegiados com trilha auditável.',
  'Terraform GitHub Seguro': 'Cria repositórios do GitHub já protegidos, com cada decisão de segurança testada e documentada.',
  'Deception Loop': 'Converte IOCs e eventos de arquivos-isca em regras YARA e bloqueios de firewall.',
  'IOC Enricher': 'Enriquece indicadores com OSINT e IA para apoiar a triagem defensiva.',
  'Digital Divide Observatory': 'Atlas de conectividade com dados do Banco Mundial, em português e inglês, verificado todo dia.',
  Statecraft: 'Reúne vulnerabilidades, briefings e busca de IOCs em uma plataforma de CTI.',
  'KQL Detection as Code': 'Detecções KQL versionadas como código e testadas num motor Kusto real a cada push.',
  'NetShield SOC': 'Laboratório de perímetro com NGFW, IDS e SIEM para validar detecção e tuning.',
};

function ProjectProof({ proof }) {
  if (!proof) return null;
  return <p className="project-proof">{proof.ci && <a href={proof.ci} target="_blank" rel="noreferrer">CI no GitHub Actions <ArrowUpRight size={14} aria-hidden="true" /></a>}{proof.tests && <span>{proof.tests}</span>}{proof.evidence && <span>{proof.evidence}</span>}</p>;
}

// Clicar na capa abre os detalhes; pelo teclado, o mesmo é feito pelo botão "Ver detalhes".
function ProjectCover({ project, onDetails }) {
  const open = (event) => onDetails(project, event.currentTarget.parentElement.querySelector('.project-links button'));
  return <div className="project-visual" onClick={open}><img src={projectCaptures[project.title] || project.media} alt={projectDiagramAlts[project.title] || 'Captura da interface do projeto ' + project.title} width="1200" height="675" loading="lazy" decoding="async" /></div>;
}

// <dialog> nativo: o navegador cuida do foco, do Esc e do fundo inerte.
function ProjectDetails({ project, opener, onClose }) {
  const dialogRef = useRef(null);
  const capture = projectCaptures[project.title] || project.media;
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);
  const handleClose = () => { opener?.focus?.(); onClose(); };
  return <dialog ref={dialogRef} className="detail-dialog" aria-labelledby="detail-title" onClose={handleClose} onClick={(event) => { if (event.target === event.currentTarget) dialogRef.current.close(); }}><div className="detail-body">
    <button className="detail-close" type="button" onClick={() => dialogRef.current.close()} aria-label="Fechar detalhes"><X size={20} /></button>
    <div className="detail-head" style={{ '--brand': project.accent }}><img src={project.logo} alt="" width="72" height="72" /><h3 id="detail-title">{displayTitle(project)}</h3></div>
    <p className="detail-text">{project.description}</p>
    <ProjectProof proof={project.proof} />
    {project.livePaused && <p className="detail-paused">Demo pública temporariamente fora do ar. O código continua no repositório.</p>}
    {capture && <figure className="detail-capture"><img src={capture} alt={projectDiagramAlts[project.title] || project.mediaCaption || 'Captura da interface do projeto ' + project.title} loading="lazy" />{project.mediaCaption && <figcaption>{project.mediaCaption}</figcaption>}</figure>}
    {project.logs?.length > 0 && <div className="detail-log"><h4>Registro técnico</h4><ul>{project.logs.map(({ prefix, value }) => <li key={prefix + value}><code>{prefix.trim()}</code><span>{value}</span></li>)}</ul></div>}
    {project.evidence?.items?.length > 0 && <div className="detail-evidence"><h4>Evidências do projeto</h4>{project.evidence.items.map((item) => <figure key={item.id}><img src={item.src} alt={item.title} loading="lazy" /><figcaption><strong>{item.title}</strong><span>{item.description}</span></figcaption></figure>)}</div>}
    <div className="project-links">{liveHref(project) && <a href={liveHref(project)} target="_blank" rel="noreferrer">Acessar site <ArrowUpRight size={14} aria-hidden="true" /></a>}{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">Repositório <ArrowUpRight size={14} aria-hidden="true" /></a>}</div>
  </div></dialog>;
}

function Roadmap() {
  return <div className="roadmap"><span>EM CONSTRUÇÃO / PRÓXIMOS PASSOS</span><ol>{data.roadmap.map((item) => <li key={item.title}><small>{item.status}</small><strong>{item.title}</strong><p>{item.detail}</p></li>)}</ol></div>;
}

function ProjectLinks({ project, onDetails }) {
  return <div className="project-links"><button type="button" onClick={(event) => onDetails(project, event.currentTarget)}>Ver detalhes <ArrowUpRight size={14} aria-hidden="true" /></button>{liveHref(project) && <a href={liveHref(project)} target="_blank" rel="noreferrer">Acessar site <ArrowUpRight size={14} aria-hidden="true" /></a>}{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer">Código <ArrowUpRight size={14} aria-hidden="true" /></a>}</div>;
}

function Projects() {
  const [selected, setSelected] = useState(null);
  const openDetails = (project, opener) => setSelected({ project, opener });
  return <section className="section-shell projects-section" id="projetos"><div className="page-width">
    <Heading intro="Ferramentas, laboratórios e estudos construídos para problemas concretos de segurança.">PROJETOS</Heading>
    {data.projectGroups.map((group) => {
      const projects = projectsFor(group);
      return <section className="project-group" id={group.id} aria-labelledby={group.id + '-title'} key={group.id}>
        <header className="project-group-heading"><h3 id={group.id + '-title'}>{group.title}</h3><p>{group.context}</p></header>
        {group.compact
          ? <ol className="project-compact">{projects.map((project) => <li key={project.title}><img className="project-compact-logo" src={project.logo} alt="" width="44" height="44" /><div className="project-compact-main"><h4>{displayTitle(project)}</h4><p>{projectSummaries[project.title]}</p></div><ul className="project-tags">{project.tags.slice(0, 3).map((tag) => <li key={tag}>{tag}</li>)}</ul><ProjectLinks project={project} onDetails={openDetails} /></li>)}</ol>
          : <div className="project-grid">{projects.map((project) => <article className="project-item" key={project.title}><ProjectCover project={project} onDetails={openDetails} /><h4 className="project-title"><img src={project.logo} alt="" width="28" height="28" />{displayTitle(project)}</h4><p className="project-description">{projectSummaries[project.title]}</p><div className="project-meta"><span>{statusLabel(project)}</span><span>{project.version || '—'}</span></div><ul className="project-tags">{project.tags.slice(0, 4).map((tag) => <li key={tag}>{tag}</li>)}</ul><ProjectProof proof={project.proof} /><ProjectLinks project={project} onDetails={openDetails} /></article>)}</div>}
      </section>;
    })}
    <Roadmap />
  </div>{selected && <ProjectDetails key={selected.project.title} project={selected.project} opener={selected.opener} onClose={() => setSelected(null)} />}</section>;
}

// Desenha a cadeia de evidências na primeira vez que ela entra na tela.
// Sem JavaScript, com movimento reduzido ou já visível, a lista aparece pronta.
function useTrace() {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (node.getBoundingClientRect().top < window.innerHeight) return undefined;
    node.dataset.trace = 'waiting';
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.trace = 'run';
      observer.disconnect();
    }, { rootMargin: '0px 0px -30% 0px' });
    observer.observe(node);
    return () => { observer.disconnect(); delete node.dataset.trace; };
  }, []);
  return ref;
}

function CaseStudy() {
  const study = data.caseStudy;
  const stepsRef = useTrace();
  return <section className="section-shell case-section" id="estudo-de-caso"><div className="page-width case-layout">
    <div className="case-head"><Heading intro={study.subtitle}>ESTUDO<br />DE CASO</Heading><p className="case-intro">{study.context}</p></div>
    <div className="case-study">
      <ol className="case-steps" ref={stepsRef}>{study.steps.map((step, index) => <li key={step.phase} style={{ '--i': index }}><strong>{step.phase}</strong>{step.tag && <em className={'case-tag tag-' + step.tag.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}>{step.tag}</em>}<p>{step.text}</p></li>)}</ol>
      <div className="case-attack"><h3>MITRE ATT&amp;CK</h3><ul>{study.attack.map((technique) => <li key={technique.id}><code>{technique.id}</code><span>{technique.name}</span>{technique.note && <small>{technique.note}</small>}</li>)}</ul></div>
      <p className="case-limitation"><em className="case-tag tag-limitacao">LIMITAÇÃO</em>{study.limitation}</p>
    </div>
  </div></section>;
}

function Timeline() {
  return <section className="section-shell timeline-section" id="trajetoria"><div className="page-width timeline-layout"><div><Heading intro="Do suporte e da identidade à investigação e à resposta em segurança.">TRAJETÓRIA</Heading><div className="education-note"><span>FORMAÇÃO ACADÊMICA</span><p>{data.education.course}</p><small>{data.education.institution} · {data.education.status}</small></div></div><div className="timeline-list">{[...data.experiences].reverse().map((exp) => <article key={exp.company}><span className="timeline-dot" aria-hidden="true" /><span className="timeline-index">{exp.period}</span><h3>{exp.company}</h3><p className="timeline-role">{exp.role}</p><p className="timeline-focus">{exp.focus}</p><ul className="timeline-activities">{exp.activities.slice(0, 2).map((activity) => <li key={activity}>{activity}</li>)}</ul><ul className="timeline-stack">{exp.stack.slice(0, 4).map((skill) => <li key={skill}>{skill}</li>)}</ul></article>)}</div></div><div className="page-width credentials-line"><h3>Certificações e credenciais</h3><div>{data.certifications.map((cert) => <p key={cert.name}><strong>{cert.name}</strong> / {cert.full} · {cert.issuer}</p>)}</div></div></section>;
}

const areas = [
  ['Segurança da Informação', 'Operações defensivas, investigação, resposta a incidentes e melhoria contínua de detecções.'],
  ['IAM & Governança', 'Gestão de identidades, acessos privilegiados, menor privilégio, controles e evidências para auditoria.'],
  ['Infraestrutura & Cloud', 'Visibilidade de redes e ativos, hardening, SIEM e estudo aplicado de segurança em Azure e AWS.'],
  ['Automação', 'Scripts, integrações e ferramentas que tornam a análise mais consistente e o fluxo operacional mais ágil.'],
  ['Security Engineering', 'Segurança escrita como código: infraestrutura e pipelines versionados, detecções com teste e exceções registradas com justificativa.'],
];

const categories = data.skillCategories;
const skillGroupById = Object.fromEntries(data.skillGroups.map((group) => [group.id, group]));

function Practice() {
  const [selected, setSelected] = useState(0);
  return <section className="section-shell practice-section" id="atuacao"><div className="page-width">
    <div className="practice-top"><Heading intro="Transformo eventos, acessos e riscos em decisões e controles verificáveis.">ATUAÇÃO</Heading></div>
    <div className="areas-list" id="areas">{areas.map(([title, description]) => <article key={title} className="area-row"><h3>{title}</h3><p>{description}</p></article>)}</div>
    <div className="skills-block" id="skills">
      <header className="skills-head"><h3>Competências</h3><p>Ferramentas e conhecimentos que uso no trabalho e nos projetos. Selecione uma área para explorar.</p></header>
      <div className="skill-console"><div className="skill-tabs" role="tablist" aria-label="Categorias de competências">{categories.map((cat, index) => <button key={cat.name} type="button" role="tab" id={'skill-tab-' + index} aria-controls="skill-panel" aria-selected={index === selected} tabIndex={index === selected ? 0 : -1} onClick={() => setSelected(index)} onKeyDown={(event) => { if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); const next = (index + (event.key === 'ArrowRight' ? 1 : -1) + categories.length) % categories.length; setSelected(next); document.getElementById('skill-tab-' + next)?.focus(); } }}>{cat.name}</button>)}</div><div className="skill-panel" role="tabpanel" id="skill-panel" aria-labelledby={'skill-tab-' + selected}>{categories[selected].groups.map((groupId, offset) => { const group = skillGroupById[groupId]; return <details className="skill-group" key={selected + group.label} open={offset === 0 ? true : undefined}><summary><strong>{group.label}</strong><small>{group.level}</small></summary><ul>{group.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul></details>; })}</div></div>
    </div>
  </div></section>;
}

function About() {
  return <section className="section-shell about-section" id="sobre"><div className="page-width about-layout"><div className="about-copy"><Heading>SOBRE<br />MIM</Heading><div className="prose">{data.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div><div className="academic-line"><span>FORMAÇÃO</span><p>{data.education.course}<br /><small>{data.education.institution} · {data.education.status}</small></p></div></div><Photo src={asset + 'editorial-analysis.jpg'} alt="Analista observa mapas e documentos em uma sala de trabalho" className="about-photo" /></div></section>;
}

function Contact() {
  return <section className="section-shell contact-section" id="contato"><div className="page-width contact-layout"><div><Heading intro="Para conversar sobre segurança da informação, projetos e colaboração.">VAMOS<br />CONVERSAR?</Heading><p className="contact-location">RIO DE JANEIRO, RJ / BRASIL</p></div><div className="contact-links"><a href={'mailto:' + data.person.email}><Mail aria-hidden="true" /><span><small>E-MAIL</small>{data.person.email}</span><ArrowUpRight aria-hidden="true" /></a><a href={data.person.linkedin} target="_blank" rel="noreferrer"><span className="brand-icon" aria-hidden="true">in</span><span><small>LINKEDIN</small>linkedin.com/in/ptkthg</span><ArrowUpRight aria-hidden="true" /></a><a href={data.person.github} target="_blank" rel="noreferrer"><span className="brand-icon" aria-hidden="true">gh</span><span><small>GITHUB</small>github.com/ptkthg</span><ArrowUpRight aria-hidden="true" /></a><a href={data.person.resumePath} target="_blank" rel="noreferrer"><span className="brand-icon" aria-hidden="true">CV</span><span><small>CURRÍCULO</small>Visualizar PDF</span><ArrowUpRight aria-hidden="true" /></a></div></div><footer className="site-footer page-width"><span>© {new Date().getFullYear()} PATRICK SANTOS</span><span className="footer-security"><a href="https://securityheaders.com/?q=portfolioptk.pages.dev&amp;followRedirects=on" target="_blank" rel="noreferrer">VERIFICAR CABEÇALHOS <ArrowUpRight size={14} aria-hidden="true" /></a><a href="/.well-known/security.txt">SECURITY.TXT</a></span><a href="#hero"><ArrowLeft size={14} aria-hidden="true" /> VOLTAR AO INÍCIO</a></footer></section>;
}

export default function Portfolio() {
  const active = useActiveSection(sectionIds);
  useInitialAnchor();
  return <><a className="skip-link" href="#conteudo">Pular para o conteúdo</a><Header active={active} />
    <main id="conteudo"><Hero /><Projects /><CaseStudy /><Timeline /><Practice /><About /><Contact /></main>
  </>;
}

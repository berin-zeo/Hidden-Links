import { useMemo, useState } from 'react';
import { Search, ShieldCheck, Globe2, BookOpen, Code2, LockKeyhole, Upload, ExternalLink, AlertTriangle } from 'lucide-react';
import { Canvas } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';

const starterLinks = [
  { title: 'MDN Web Docs', url: 'https://developer.mozilla.org/', category: 'Learning', description: 'Web platform documentation and tutorials.' },
  { title: 'Three.js Documentation', url: 'https://threejs.org/docs/', category: 'Development', description: 'Learn 3D graphics for the web.' },
  { title: 'EFF — Surveillance Self-Defense', url: 'https://ssd.eff.org/', category: 'Privacy', description: 'Practical guides to digital security and privacy.' },
  { title: 'OWASP Cheat Sheet Series', url: 'https://cheatsheetseries.owasp.org/', category: 'Cybersecurity', description: 'Defensive application security guidance.' },
  { title: 'Khan Academy', url: 'https://www.khanacademy.org/', category: 'Learning', description: 'Free lessons across many subjects.' },
  { title: 'Project Gutenberg', url: 'https://www.gutenberg.org/', category: 'Reading', description: 'A large library of public-domain books.' }
];
const filesOrder = ['TTTTTTTTTTT.txt', 'deeplinks categorized.txt', 'deeplinks uncategorized.txt'];
const riskRules = [
  ['Harmful / Illegal', /forg(?:e|ery|ed)|fake.?id|passport|driver.?licen[cs]e|stolen.?data|dox(?:bin|xing)?|carding|credit.?card|cc.?shop|counterfeit|hitman|weapon|drug.?market|cocaine|heroin|ransomware|malware.?service|exploit.?service|botnet|ddos.?for.?hire|hacker.?for.?hire|credential.?dump|identity.?theft/i],
  ['Untrusted', /scam|fraud|phishing|hackbb|market|vendor|dream.?market|dark.?market|uncensored|unchecked|unverified/i]
];
function classify(text, url) {
  const s = (text + ' ' + url).toLowerCase();
  for (const [label, re] of riskRules) if (re.test(s)) return label;
  if (/\.onion(?::\d+)?(?:\/|$)/i.test(url)) return 'Unverified';
  return 'Unverified';
}
function parseTxt(text, source) {
  const lines = text.split(/\r?\n/);
  const found = [];
  lines.forEach((line, index) => {
    const matches = [...line.matchAll(/https?:\/\/[^\s<>"']+/gi)];
    for (const match of matches) {
      const url = match[0].replace(/[),.;]+$/, '');
      const before = line.slice(0, match.index).replace(/[•?*_#]/g, ' ').trim();
      const title = before || url.replace(/^https?:\/\//, '').split('/')[0];
      const context = [lines[index - 1] || '', line, lines[index + 1] || '', lines[index + 2] || ''].join(' ');
      found.push({ title: title.slice(0, 140), url, category: classify(context, url), description: 'Original source entry. Treat as unverified until independently reviewed.', source, line: index + 1 });
    }
  });
  return found;
}
function Orb() {
  return <Canvas camera={{ position: [0, 0, 5] }}><ambientLight intensity={1.2} /><pointLight position={[3, 3, 3]} intensity={2} color="#8b7cff" /><Float speed={1.4} rotationIntensity={0.7} floatIntensity={0.8}><mesh><icosahedronGeometry args={[1.25, 2]} /><meshStandardMaterial color="#5b55d9" wireframe emissive="#29216e" emissiveIntensity={0.6} /></mesh></Float><Stars radius={40} depth={24} count={700} factor={3} fade speed={0.6} /></Canvas>;
}
export default function App() {
  const [links, setLinks] = useState(starterLinks);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [notice, setNotice] = useState('Upload the three original TXT files to display every extracted URL in source order. Duplicate URLs are retained.');
  const [sourceLoaded, setSourceLoaded] = useState(false);
  const [showWarnings, setShowWarnings] = useState(true);
  const categories = ['All', 'Learning', 'Privacy', 'Cybersecurity', 'Development', 'Reading', 'Harmful / Illegal', 'Untrusted', 'Unverified'];
  const filtered = useMemo(() => links.filter(item => (category === 'All' || item.category === category) && (item.title + item.description + item.url).toLowerCase().includes(query.toLowerCase())), [links, query, category]);
  function importTxt(event) {
    const files = [...(event.target.files || [])];
    if (!files.length) return;
    const ordered = files.sort((a, b) => {
      const ai = filesOrder.indexOf(a.name), bi = filesOrder.indexOf(b.name);
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });
    Promise.all(ordered.map(file => new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, text: String(reader.result || '') });
      reader.onerror = () => resolve({ name: file.name, text: '' });
      reader.readAsText(file);
    }))).then(results => {
      const imported = results.flatMap(item => parseTxt(item.text, item.name));
      setLinks(imported);
      setSourceLoaded(true);
      setCategory('All');
      setQuery('');
      setNotice(`Loaded ${imported.length.toLocaleString()} URL entries from ${results.length} TXT file(s). Original file order, line order, and duplicate occurrences are retained. Risk labels are automated warnings, not proof of site activity.`);
    });
    event.target.value = '';
  }
  const riskCount = links.filter(x => x.category === 'Harmful / Illegal').length;
  const untrustedCount = links.filter(x => x.category === 'Untrusted' || x.category === 'Unverified').length;
  return <main>
    <div className="ambient"><div className="glow g1"/><div className="glow g2"/></div>
    <nav className="nav"><a className="brand" href="#"><span className="brand-icon"><ShieldCheck size={20}/></span> HIDDEN<span className="accent">LINKS</span></a><a className="repo" href="https://github.com/berin-zeo/Hidden-Links" target="_blank" rel="noreferrer"><Code2 size={16}/> Repository <ExternalLink size={13}/></a></nav>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span/> SOURCE-ORDER LINK ARCHIVE</div><h1>Explore beyond<br/><em>the obvious.</em></h1><p>An indexed archive that preserves the original order of your TXT sources, with visible risk labels and clear warnings.</p><div className="hero-actions"><a className="primary" href="#directory">Explore directory <span>↗</span></a><label className="secondary"><Upload size={16}/> Import original TXT files<input type="file" accept=".txt,text/plain" multiple onChange={importTxt}/></label></div></div>
      <div className="orb"><Orb/><div className="orb-tag"><Globe2 size={14}/> SOURCE / REVIEW / WARN</div></div>
    </section>
    <section className="stats"><div><strong>{links.length.toLocaleString()}</strong><span>URL ENTRIES</span></div><div><strong>{riskCount.toLocaleString()}</strong><span>HIGH-RISK LABELS</span></div><div><strong>{untrustedCount.toLocaleString()}</strong><span>UNTRUSTED / UNVERIFIED</span></div></section>
    <section className="directory" id="directory"><div className="section-head"><div><div className="eyebrow">THE COLLECTION</div><h2>Complete source directory</h2></div><span className="count">{filtered.length.toLocaleString()} RESULTS</span></div>
      <div className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search title, URL, source, or risk..."/></div>
      <div className="filters">{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      {notice && <div className="notice">{notice}</div>}
      {!sourceLoaded && <div className="notice"><AlertTriangle size={17}/> The original collection is not embedded in this deployment yet. Select all three extracted TXT files together above; entries will then load in their original sequence.</div>}
      {showWarnings && <div className="warning-panel"><AlertTriangle size={18}/><div><strong>Safety notice</strong><p>All entries from the source are treated as unverified. High-risk entries are labelled for research awareness. Links to .onion destinations and entries labelled Harmful / Illegal or Untrusted are shown as text only, not clickable. Never submit personal, payment, or login information to unknown sites.</p></div><button onClick={()=>setShowWarnings(false)}>Dismiss</button></div>}
      <div className="cards">{filtered.map((item,i)=><article className="resource" key={item.source+item.line+item.url+i}><div className="resource-top"><span className="resource-icon"><BookOpen size={18}/></span><span className="count">#{i+1}</span></div><span className="tag">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><div className="domain">{item.url}</div><div className="domain">SOURCE: {item.source} · LINE {item.line}</div></article>)}</div>
      {filtered.length===0 && <div className="empty">No matching entries. Import the original TXT files or change your search.</div>}
    </section>
    <footer><span>HIDDEN<span className="accent">LINKS</span> © 2026</span><span>Original order retained · Risk labels are automated · Verify independently</span></footer>
  </main>;
}
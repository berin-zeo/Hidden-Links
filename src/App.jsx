import { useMemo, useState } from 'react';
import { Search, ShieldCheck, Globe2, BookOpen, Code2, LockKeyhole, Upload, ExternalLink, Github } from 'lucide-react';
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
const categories = ['All', 'Learning', 'Privacy', 'Cybersecurity', 'Development', 'Reading'];

function Orb() {
  return <Canvas camera={{ position: [0, 0, 5] }}><ambientLight intensity={1.2} /><pointLight position={[3, 3, 3]} intensity={2} color="#8b7cff" /><Float speed={1.4} rotationIntensity={0.7} floatIntensity={0.8}><mesh><icosahedronGeometry args={[1.25, 2]} /><meshStandardMaterial color="#5b55d9" wireframe emissive="#29216e" emissiveIntensity={0.6} /></mesh></Float><Stars radius={40} depth={24} count={700} factor={3} fade speed={0.6} /></Canvas>;
}

export default function App() {
  const [links, setLinks] = useState(starterLinks);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [notice, setNotice] = useState('');
  const filtered = useMemo(() => links.filter(item => (category === 'All' || item.category === category) && (item.title + item.description + item.url).toLowerCase().includes(query.toLowerCase())), [links, query, category]);

  function importTxt(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const found = String(reader.result).match(/https?:\/\/[^\s<>"']+/g) || [];
      const safe = found.map(raw => raw.replace(/[),.;]+$/, '')).filter(url => {
        try {
          const host = new URL(url).hostname.toLowerCase();
          return !/(\.onion$|stealer|carding|dox|forged|fake.?id|stolen.?data|malware.?service)/i.test(host + url);
        } catch { return false; }
      });
      const additions = safe.map(url => ({ title: new URL(url).hostname, url, category: 'Imported', description: 'Imported from your TXT file. Review before sharing.' }));
      setLinks(prev => [...prev, ...additions.filter(a => !prev.some(p => p.url === a.url))]);
      setNotice(`Imported ${additions.length} candidate link(s). Unsafe or invalid entries were filtered; review all links before sharing.`);
    };
    reader.readAsText(file);
    event.target.value = '';
  }

  return <main>
    <div className="ambient"><div className="glow g1"/><div className="glow g2"/></div>
    <nav className="nav"><a className="brand" href="#"><span className="brand-icon"><ShieldCheck size={20}/></span> HIDDEN<span className="accent">LINKS</span></a><a className="repo" href="https://github.com/berin-zeo/Hidden-Links" target="_blank" rel="noreferrer"><Github size={16}/> Repository <ExternalLink size={13}/></a></nav>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span/> CURATED KNOWLEDGE NETWORK</div><h1>Explore beyond<br/><em>the obvious.</em></h1><p>A clean, searchable collection of useful resources for learning, privacy, defensive security, and the open web.</p><div className="hero-actions"><a className="primary" href="#directory">Explore directory <span>↗</span></a><label className="secondary"><Upload size={16}/> Import TXT<input type="file" accept=".txt,text/plain" onChange={importTxt}/></label></div></div>
      <div className="orb"><Orb/><div className="orb-tag"><Globe2 size={14}/> OPEN WEB / DISCOVER</div></div>
    </section>
    <section className="stats"><div><strong>{links.length.toString().padStart(2,'0')}</strong><span>RESOURCES</span></div><div><strong>06</strong><span>STARTER TOPICS</span></div><div><strong>100%</strong><span>SEARCHABLE</span></div></section>
    <section id="directory" className="directory"><div className="section-head"><div><div className="eyebrow">THE COLLECTION</div><h2>Resource directory</h2></div><span className="count">{filtered.length} RESULTS</span></div>
      <div className="search"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search resources, topics, domains..."/></div>
      <div className="filters">{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      {notice && <div className="notice">{notice}</div>}
      <div className="cards">{filtered.map((item,i)=><a className="resource" key={item.url+i} href={item.url} target="_blank" rel="noopener noreferrer"><div className="resource-top"><span className="resource-icon">{item.category==='Privacy'?<LockKeyhole size={18}/>:item.category==='Development'?<Code2 size={18}/>:<BookOpen size={18}/>}</span><ExternalLink size={15}/></div><span className="tag">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><div className="domain">{item.url.replace(/^https?:\/\//,'').split('/')[0]}</div></a>)}</div>
      {filtered.length===0 && <div className="empty">No matching resources. Try another search or category.</div>}
    </section>
    <footer><span>HIDDEN<span className="accent">LINKS</span> © 2026</span><span>Explore responsibly · Verify links before use</span></footer>
  </main>;
}
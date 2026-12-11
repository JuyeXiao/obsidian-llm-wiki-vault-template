---
type: moc
summary: Literature dashboard — live search + topic/source facets + list/by-month views, unified browsing over every literature note in ZETA/LITERATURE.
cssclasses:
  - hide-properties_editing
  - hide-properties_reading
---

# 📖 Literature Notes

```datacorejsx
// ===== Literature dashboard =====
// Reuses the shared primitives from SYSTEM/SCRIPTS/datacore_helpers.md
// (chip / tabTable / TabbedView / fmtDate / toDay / tagMatches / TOPIC_TO_CLUSTER / WIKI_CLUSTERS).
// Dashboard logic is inlined in this MOC (not in the shared helpers) to avoid vault-wide cascading failures.
const H = await dc.require(dc.headerLink("SYSTEM/SCRIPTS/datacore_helpers.md", "Helpers"));

const QPATH = "ZETA/LITERATURE";
const PAGE_SIZE = 10;   // items per page in list view
// Cluster colors — keys must match WIKI_CLUSTERS / TOPIC_TO_CLUSTER in the helpers.
const CLUSTER_COLOR = {
  "Data": "#0d6efd", "AI": "#7048e8", "Productivity": "#20a779", "Career": "#d6336c",
  "Uncategorized": "#6c757d"
};

const sv = v => String(v == null ? "" : v).trim();
const titleOf = p => p.$name || sv(p.$path).split("/").pop().replace(/\.md$/, "");
const kwText  = p => { const k = p.value("keywords"); return Array.isArray(k) ? k.join(" ") : sv(k); };

// Map this note's topic tags to cluster names via TOPIC_TO_CLUSTER (deduped)
function clustersOf(p) {
  const out = [];
  for (let i = 0; i < H.TOPIC_TO_CLUSTER.length; i++) {
    const r = H.TOPIC_TO_CLUSTER[i];
    if (H.tagMatches(p.$tags, r.topic)) {
      const c = r.cluster.replace("#wiki/", "");
      if (out.indexOf(c) < 0) out.push(c);
    }
  }
  return out;
}

const platformOf = p => H.rawSourceLabel(p.value("reference"));

function renderClusters(cs) {
  return <div style={{display:"flex",gap:"4px",flexWrap:"wrap",justifyContent:"center",alignItems:"center"}}>
    {(cs && cs.length)
      ? cs.map((c,i)=><span key={i}>{H.chip(c, CLUSTER_COLOR[c]||"#5c6bc0")}</span>)
      : <span style={{opacity:0.4}}>—</span>}
  </div>;
}

function FacetChip(props){
  return <button onClick={props.onClick} style={{border:"none",cursor:"pointer",borderRadius:"999px",
    padding:"3px 10px",fontSize:"0.8em",fontWeight:600,
    background: props.active ? (props.color||"var(--interactive-accent)") : "var(--background-modifier-border)",
    color: props.active ? "#fff" : "var(--text-muted)"}}>{props.label}{props.count!=null?(" "+props.count):""}</button>;
}

const defaults = () => ({q:"", cluster:null, platform:null, sortKey:"modified", sortDir:"desc", view:"list", pages:{}});
const readingKey = Symbol.for("public-vault.literature-reading.v1");

function readingPositions(vault) {
  return vault[readingKey] || (vault[readingKey] = new WeakMap());
}

function LiteratureReader({ leaf }) {
  const pages = dc.useQuery(`@page and path("${QPATH}")`);
  const saved = readingPositions(dc.app.vault);
  const [state, setState] = dc.useState(() => saved.get(leaf) || defaults());
  const latest = dc.useRef(state);
  const {q, cluster, platform, sortKey, sortDir, view} = state;
  function update(patch) {
    const next = {...latest.current, ...patch};
    latest.current = next;
    saved.set(leaf, next);
    setState(next);
  }
  function filter(patch) { update({...patch, pages:{}}); }
  function onSort(k) {
    const previous = latest.current;
    filter({sortKey:k, sortDir:k === previous.sortKey ? (previous.sortDir === "asc" ? "desc" : "asc") : (k === "title" ? "asc" : "desc")});
  }
  function SortHeader(props) {
    const active = sortKey === props.k;
    return <span onClick={e=>{e.stopPropagation(); onSort(props.k);}}
      style={{cursor:"pointer",userSelect:"none",whiteSpace:"nowrap",
              fontWeight:active?700:undefined, color:active?"var(--text-accent)":undefined}}>
      {props.label}<span style={{marginLeft:"3px",fontSize:"0.85em",opacity:active?0.9:0.35}}>
        {active ? (sortDir==="asc"?"▲":"▼") : "⇅"}</span></span>;
  }

  // Derive: per note compute hay (search string) / clusters / platform (literature notes only, self-excluding this MOC)
  const idx = dc.useMemo(() => pages.filter(p => sv(p.value("type")) === "literature_note")
    .map(p => ({ p, hay:(titleOf(p)+" "+sv(p.value("summary"))+" "+kwText(p)).toLowerCase(),
                 clusters:clustersOf(p), platform:platformOf(p) })), [pages]);

  // Facet counts
  const facets = dc.useMemo(() => {
    const cC = {}; H.WIKI_CLUSTERS.forEach(c=>cC[c]=0); let un=0; const pC={};
    idx.forEach(r => { if(!r.clusters.length) un++; r.clusters.forEach(c=>{if(cC[c]!=null)cC[c]++;});
      if(r.platform) pC[r.platform]=(pC[r.platform]||0)+1; });
    return { cC, un, pC };
  }, [idx]);
  const platforms = Object.keys(facets.pC).sort((a,b)=>facets.pC[b]-facets.pC[a]);

  // Three-facet AND combination + new→old sort
  const filtered = dc.useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = idx.filter(r => {
      if (needle && r.hay.indexOf(needle) < 0) return false;
      if (cluster) { if (cluster==="Uncategorized") { if (r.clusters.length) return false; }
                     else if (r.clusters.indexOf(cluster) < 0) return false; }
      if (platform && r.platform !== platform) return false;
      return true;
    });
    return H.sortMocRows(out, sortKey, sortDir, titleOf);
  }, [idx, q, cluster, platform, sortKey, sortDir]);

  // Columns: the Source column only appears with ≥2 platforms
  const cols = dc.useMemo(() => {
    const c = [ {id:"title",title:<SortHeader k="title" label="Title" />,value:p=>p.$link},
                {id:"cluster",title:"Topic",value:p=>clustersOf(p),render:renderClusters} ];
    if (platforms.length >= 2) c.push({id:"platform",title:"Source",width:"minimum",value:p=>platformOf(p)||"—"});
    c.push({id:"created",title:<SortHeader k="created" label="Created" />,width:"minimum",value:p=>H.fmtDate(p.value("created"),"yyyy-MM-dd")});
    c.push({id:"modified",title:<SortHeader k="modified" label="Modified" />,width:"minimum",value:p=>H.fmtDate(p.$mtime,"yyyy-MM-dd")});
    c.push({id:"summary",title:"Summary",value:p=>sv(p.value("summary"))||"—"});
    return c;
  }, [platforms.length, sortKey, sortDir]);

  const months = dc.useMemo(() => {
    if (view !== "month") return null;
    const groups = new Map();
    for (const p of filtered) {
      const month = H.fmtDate(p.value("created"), "yyyy-MM");
      if (!groups.has(month)) groups.set(month, []);
      groups.get(month).push(p);
    }
    return groups;
  }, [filtered, view]);
  function lastPage(count) { return Math.max(0, Math.ceil(count/PAGE_SIZE)-1); }
  dc.useEffect(() => {
    const current = latest.current.pages, clamped = {...current};
    for (const id of Object.keys(current)) {
      if (id !== "list" && !months) continue;
      const count = id === "list" ? filtered.length : (months.get(id)?.length || 0);
      clamped[id] = Math.min(current[id], lastPage(count));
    }
    if (Object.keys(current).some(id => current[id] !== clamped[id])) update({pages:clamped});
  }, [filtered, months]);
  function pageTable(rows, id) {
    const last = lastPage(rows.length), page = Math.min(state.pages[id] || 0, last);
    const go = n => update({pages:{...latest.current.pages, [id]:n}});
    return <div>
      <dc.Table columns={cols} rows={rows.slice(page*PAGE_SIZE, (page+1)*PAGE_SIZE)} paging={false} />
      {last > 0 && <nav aria-label={"Pages: "+id} style={{display:"flex",alignItems:"center",gap:"8px",marginBlock:"8px"}}>
        <button disabled={!page} onClick={()=>go(page-1)}>Previous</button>
        <span>Page {page+1} of {last+1}</span>
        <button disabled={page===last} onClick={()=>go(page+1)}>Next</button>
      </nav>}
    </div>;
  }

  return <div style={{fontFamily:"var(--font-interface)"}}>
    <div style={{fontSize:"1.3em",fontWeight:700,color:"var(--text-accent)",marginBottom:"8px"}}>📖 Literature Notes · {idx.length} total</div>
    <input type="text" value={q} aria-label="Search literature" onInput={e=>filter({q:e.target.value})} placeholder="🔍 Search title / summary / keywords…"
      style={{width:"100%",boxSizing:"border-box",padding:"7px 12px",borderRadius:"8px",
      border:"1px solid var(--background-modifier-border)",background:"var(--background-primary)",
      color:"var(--text-normal)",fontSize:"0.95em",marginBottom:"8px"}} />
    <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"6px"}}>
      <FacetChip label="All" active={!cluster} onClick={()=>filter({cluster:null})} />
      {H.WIKI_CLUSTERS.filter(c=>facets.cC[c]>0).map(c=>
        <FacetChip key={c} label={c} count={facets.cC[c]} color={CLUSTER_COLOR[c]}
          active={cluster===c} onClick={()=>filter({cluster:cluster===c?null:c})} />)}
      {facets.un>0 && <FacetChip label="Uncategorized" count={facets.un} color={CLUSTER_COLOR["Uncategorized"]}
        active={cluster==="Uncategorized"} onClick={()=>filter({cluster:cluster==="Uncategorized"?null:"Uncategorized"})} />}
    </div>
    {(platforms.length >= 2 || platform) && <div style={{display:"flex",gap:"6px",flexWrap:"wrap",marginBottom:"6px"}}>
      <FacetChip label="All Sources" active={!platform} onClick={()=>filter({platform:null})} />
      {platforms.map(pl=><FacetChip key={pl} label={pl} count={facets.pC[pl]}
        active={platform===pl} onClick={()=>filter({platform:platform===pl?null:pl})} />)}
    </div>}
    <div style={{marginTop:"6px"}}>
      <div style={{display:"flex",gap:"6px",marginBottom:"12px"}}>
        <H.TabButton label="📋 List" active={view==="list"} count={filtered.length} onClick={()=>update({view:"list"})} />
        <H.TabButton label="🗓 By Month" active={view==="month"} count={filtered.length} onClick={()=>update({view:"month"})} />
      </div>
      {!filtered.length ? H.emptyState("No matching literature notes") : view === "list" ? pageTable(filtered,"list") :
        [...months.keys()].sort().reverse().map(m => <section key={m}>
          <strong>{m} · {months.get(m).length}</strong>{pageTable(months.get(m),m)}
        </section>)}
    </div>
  </div>;
}
return function LiteratureDashboard() {
  const root = dc.useRef(null), [owner, setOwner] = dc.useState(null);
  dc.useEffect(() => {
    const leaf = dc.app.workspace.getLeavesOfType("markdown").find(l => l.containerEl.contains(root.current));
    setOwner(leaf || root.current);
  }, []);
  return <div ref={root}>{owner && <LiteratureReader leaf={owner} />}</div>;
};
```

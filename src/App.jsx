import { useEffect, useState } from "react";
import { RESTAURANTS, GROCERY, SENMON, DAIGAKU, ESSENTIALS } from "./data.js";

const maps = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q + " Osaka");
const web = (q) => "https://www.google.com/search?q=" + encodeURIComponent(q + " international students admission");
const near = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q + " near me");

const KINDS = { food: "red", shop: "green", school: "blue" };
const ALL = [
  ...RESTAURANTS.map((x) => ({ ...x, kind: "food", label: "Restaurant" })),
  ...GROCERY.map((x) => ({ ...x, kind: "shop", label: "Grocery" })),
  ...SENMON.map((x) => ({ ...x, kind: "school", label: "Senmon", school: true })),
  ...DAIGAKU.map((x) => ({ ...x, kind: "school", label: "University", school: true })),
];

function Card({ item }) {
  return (
    <li className={"card " + KINDS[item.kind]}>
      <div className="top">
        <strong>{item.name}</strong>
        <span className="badge">{item.label}</span>
      </div>
      <p className="area">📍 {item.area}</p>
      <p className="note">{item.note}</p>
      <div className="row">
        <a href={maps(item.name)} target="_blank" rel="noreferrer">Open in Maps</a>
        {item.school && <a href={web(item.name)} target="_blank" rel="noreferrer">Admissions info</a>}
      </div>
    </li>
  );
}

export default function App() {
  const [tab, setTab] = useState("home");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [path, setPath] = useState(null);
  const [done, setDone] = useState(() => {
    try { return JSON.parse(localStorage.getItem("sl-essentials") || "[]"); } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem("sl-essentials", JSON.stringify(done)); } catch { /* ok */ }
  }, [done]);

  const query = q.trim().toLowerCase();
  const found = ALL.filter((x) => [x.name, x.area, x.note, x.label].some((t) => t.toLowerCase().includes(query)));
  const toggle = (id) => setDone(done.includes(id) ? done.filter((d) => d !== id) : [...done, id]);

  return (
    <div className="app">
      <header>
        <div className="logo">🇱🇰</div>
        <div><h1>SL in Japan</h1><p>Find your essentials nearby</p></div>
      </header>

      <main>
        {tab === "home" && (
          <>
            <h2 className="hero">Find What You<br />Need, Nearby.</h2>
            <input className="search" type="search" placeholder="🔍 Search restaurants, stores, universities..." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />

            {query ? (
              <>
                <h3>Results ({found.length})</h3>
                <ul className="list">{found.map((x) => <Card key={x.name} item={x} />)}</ul>
                {found.length === 0 && <p className="note">Nothing found. Try the "near me" buttons.</p>}
              </>
            ) : (
              <>
                <h3>Explore Categories</h3>
                <div className="tiles">
                  <button className={"tile red" + (filter === "food" ? " on" : "")} onClick={() => setFilter(filter === "food" ? "all" : "food")}>🍜<span>Restaurants</span></button>
                  <button className="tile blue" onClick={() => setTab("next")}>🎓<span>Universities</span></button>
                  <button className={"tile green" + (filter === "shop" ? " on" : "")} onClick={() => setFilter(filter === "shop" ? "all" : "shop")}>🛒<span>Grocery</span></button>
                </div>

                <div className="near">
                  <a href={near("Sri Lankan restaurant")} target="_blank" rel="noreferrer">📍 Sri Lankan food near me</a>
                  <a href={near("Sri Lankan grocery store")} target="_blank" rel="noreferrer">📍 Sri Lankan grocery near me</a>
                  <a href={near("halal food")} target="_blank" rel="noreferrer">📍 Halal near me</a>
                </div>

                {filter !== "shop" && (<><h3>🍜 Sri Lankan Restaurants in Osaka</h3><ul className="list">{ALL.filter((x) => x.kind === "food").map((x) => <Card key={x.name} item={x} />)}</ul></>)}
                {filter !== "food" && (<><h3>🛒 Grocery and Halal</h3><ul className="list">{ALL.filter((x) => x.kind === "shop").map((x) => <Card key={x.name} item={x} />)}</ul></>)}
                <p className="fine">Hours and menus change. Open the card in Maps to check before you go. Sri Lankan shops open and close often, so use the "near me" buttons too.</p>
              </>
            )}
          </>
        )}

        {tab === "next" && (
          <>
            <h2 className="hero">After language school,<br />where next?</h2>
            <div className="choice">
              <button className={"pick" + (path === "senmon" ? " on" : "")} onClick={() => setPath("senmon")}><b>専門学校 Senmon</b><span>2–3 years, hands-on skills, fast path to a job</span></button>
              <button className={"pick" + (path === "daigaku" ? " on" : "")} onClick={() => setPath("daigaku")}><b>大学 Daigaku</b><span>4 years, academic study, wider choice of majors</span></button>
            </div>
            {path === "senmon" && (<><h3>Senmon gakko in Osaka</h3><ul className="list">{ALL.filter((x) => x.label === "Senmon").map((x) => <Card key={x.name} item={x} />)}</ul></>)}
            {path === "daigaku" && (<><h3>Universities in Osaka</h3><ul className="list">{ALL.filter((x) => x.label === "University").map((x) => <Card key={x.name} item={x} />)}</ul></>)}
            {path && <p className="fine">This is a starting list, not a ranking. Check the required Japanese level (often N3–N2 for senmon, N2–N1 for university), exams, fees and scholarships on each school's page.</p>}
          </>
        )}

        {tab === "must" && (
          <>
            <h2 className="hero">First things<br />to do in Japan</h2>
            <p className="note">{done.length} of {ESSENTIALS.length} done</p>
            <ul className="list">
              {ESSENTIALS.map((e) => (
                <li key={e.id} className={"card green" + (done.includes(e.id) ? " done" : "")}>
                  <label className="check"><input type="checkbox" checked={done.includes(e.id)} onChange={() => toggle(e.id)} /><strong>{e.title}</strong></label>
                  <p className="note">{e.text}</p>
                </li>
              ))}
            </ul>
            <div className="row"><a href="https://www.google.com/search?q=Embassy+of+Sri+Lanka+in+Tokyo" target="_blank" rel="noreferrer">Embassy of Sri Lanka in Tokyo</a></div>
          </>
        )}
      </main>

      <nav>
        <button className={tab === "home" ? "on" : ""} onClick={() => setTab("home")}>🏠<span>Home</span></button>
        <button className={tab === "next" ? "on" : ""} onClick={() => setTab("next")}>🎓<span>Next step</span></button>
        <button className={tab === "must" ? "on" : ""} onClick={() => setTab("must")}>✅<span>Essentials</span></button>
      </nav>
    </div>
  );
}

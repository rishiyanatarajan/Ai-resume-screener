const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const chips = (list, cls = "") => list.map(s => `<span class="chip ${cls}">${esc(s)}</span>`).join("") || "<small>None</small>";
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
let current = null, ranked = [], bulkRows = [];

function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600); }

function loadScript(src) {
  return new Promise((ok, no) => {
    if (document.querySelector(`script[src="${src}"]`)) return ok();
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error("Could not load the file reader. Check your internet connection.")); };
    document.head.append(s);
  });
}
const CDN = "https://cdnjs.cloudflare.com/ajax/libs/";
async function readFile(f) {
  const ext = f.name.split(".").pop().toLowerCase();
  if (ext === "txt") return f.text();
  if (ext === "docx") {
    await loadScript(CDN + "mammoth/1.8.0/mammoth.browser.min.js");
    return (await mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value;
  }
  if (ext === "pdf") {
    await loadScript(CDN + "pdf.js/3.11.174/pdf.min.js");
    pdfjsLib.GlobalWorkerOptions.workerSrc = CDN + "pdf.js/3.11.174/pdf.worker.min.js";
    const pdf = await pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise;
    let out = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const { items } = await (await pdf.getPage(i)).getTextContent();
      out += items.map(t => t.str + (t.hasEOL ? "\n" : "")).join("") + "\n";
    }
    return out;
  }
  throw new Error("Please use a PDF, DOCX or TXT file.");
}

function show(tab) {
  $$(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  $$(".panel").forEach(p => p.classList.toggle("active", p.id === tab));
}

function analyze(save = true) {
  const text = $("#resumeText").value.trim();
  if (text.length < 40) return toast("Please upload or paste a resume first.");
  current = NLP.analyze(text); ranked = NLP.rankJobs(current);
  $("#results").hidden = false;
  $("#stats").innerHTML = [[current.name, "Candidate"], [current.all.length, "Skills found"], [current.count, "Words"], [current.years || "—", "Years mentioned"], [ranked[0].score ? ranked[0].title : "—", "Best fit role"]]
    .map(([v, l]) => `<div class="stat glass"><b>${esc(v)}</b><span>${l}</span></div>`).join("");
  $("#gauge").innerHTML = Charts.gauge(current.score);
  $("#breakdown").innerHTML = Object.entries(current.parts).map(([k, [v, m]]) => `<div class="bline"><span>${k}</span><span>${Math.round(v)}/${m}</span></div><div class="bar"><i style="width:${v / m * 100}%"></i></div>`).join("");
  $("#radar").innerHTML = Charts.radar(current.skills);
  $("#skills").innerHTML = Object.entries(current.skills).map(([c, l]) => `<p><b>${esc(c)}</b></p><p>${chips(l)}</p>`).join("") || "No known skills found.";
  $("#tips").innerHTML = current.tips.map(t => `<li>${esc(t)}</li>`).join("");
  const kw = NLP.topKeywords(text), max = kw[0]?.[1] || 1;
  $("#cloud").innerHTML = kw.map(([w, n], i) => `<span style="font-size:${.85 + n / max * 1.5}rem;color:var(--${"abc"[i % 3]});animation-delay:-${i % 7 / 2}s">${esc(w)}</span>`).join("");
  renderJobs(); renderQuestions();
  if (save) {
    const hist = store.get("hist", []).filter(h => h.text !== text);
    hist.unshift({ name: current.name, score: current.score, date: new Date().toLocaleString(), text });
    store.set("hist", hist.slice(0, 10)); renderHistory();
    toast("Analysis complete ✨");
  }
}

function renderJobs() {
  const q = $("#jobSearch").value.toLowerCase(), cat = $("#jobCat").value, saved = store.get("saved", []);
  const list = (current ? ranked : JOBS).filter(j => (!cat || j.cat === cat) && (!$("#savedOnly").checked || saved.includes(j.title)) && (j.title + j.skills.join(" ")).toLowerCase().includes(q));
  $("#jobList").innerHTML = list.map((j, i) => `<div class="job glass" style="animation-delay:${i * 40}ms">
    <button class="save" data-job="${esc(j.title)}" aria-label="Save job">${saved.includes(j.title) ? "★" : "☆"}</button>
    <h3>${esc(j.title)}</h3><small>${j.cat} · ${j.level} level</small><p>${esc(j.desc)}</p>
    ${current ? `<div class="pct">${j.score}%</div><div class="bar"><i style="width:${j.score}%"></i></div>${chips(j.matched, "ok")}
      <details><summary>Skill gap roadmap (${j.missing.length})</summary>${j.missing.map((s, k) => `<p>Step ${k + 1}: learn <b>${esc(s)}</b> and build a small project with it.</p>`).join("") || "<p>You have every listed skill!</p>"}</details>` : chips(j.skills)}
    <p><a style="color:var(--b)" target="_blank" rel="noopener" href="https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(j.title)}">Search openings ↗</a></p></div>`).join("") || "<p>No jobs match your filters.</p>";
}

function renderQuestions() {
  const t = [s => `Explain a project where you used ${s}. What was hard?`, s => `How would you teach ${s} to a beginner?`, s => `What are common mistakes people make with ${s}?`, s => `How do you debug a problem involving ${s}?`];
  $("#questions").innerHTML = current ? current.all.slice(0, 12).map((s, i) => `<details><summary>${esc(t[i % 4](s))}</summary><p>Answer with STAR: Situation, Task, Action, Result. Mention one real example and one number.</p></details>`).join("") +
    ["Tell me about yourself.", "Why should we hire you?", "Describe a failure and what you learned."].map(q => `<details><summary>${q}</summary><p>Keep it under two minutes and connect it to the role.</p></details>`).join("") : "<p>Analyze a resume first.</p>";
}

function writeLetter() {
  if (!current) return toast("Analyze a resume first.");
  const co = $("#clCompany").value.trim() || "your company", role = $("#clRole").value.trim() || ranked[0].title;
  const top = current.all.slice(0, 5).join(", ") || "the skills this role needs";
  const tone = {
    formal: ["Dear Hiring Manager,", `I wish to apply for the position of ${role} at ${co}.`, "I would welcome the opportunity to discuss my application.", "Yours sincerely,"],
    warm: [`Hello ${co} team,`, `I was glad to find the ${role} opening, and I would love to be part of your work.`, "It would be a pleasure to talk with you.", "Warm regards,"],
    bold: ["Dear Hiring Manager,", `${co} needs a ${role} who delivers. I am ready to do that.`, "Let us talk about what I can build for you.", "Best,"]
  }[$("#clTone").value];
  const [hi, open, close, bye] = tone;
  $("#paper").innerHTML = esc([`Application for ${role}`, new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }), "", hi, "", open, "", `My strengths include ${top}. I apply them to practical problems and keep learning as tools change. My resume describes the projects and results behind these skills.`, "", close, "", bye].join("\n")) +
    `\n<span class="sign">${esc(current.name)}</span>\n${esc([current.email, current.phone].filter(Boolean).join(" · "))}`;
}

function renderMatch() {
  const jd = $("#jdText").value.trim(), resume = $("#resumeText").value.trim();
  if (resume.length < 40 || jd.length < 30) return toast("Add your resume (Analyze tab) and a job description.");
  const m = NLP.matchJD(resume, jd);
  $("#matchOut").innerHTML = `<div class="cols"><div class="card glass center">${Charts.gauge(m.score, "% match")}<p>Text similarity (TF-IDF cosine): ${m.sim.toFixed(2)}</p></div>
    <div class="card glass"><h3>Matched skills</h3>${chips(m.matched, "ok")}<h3>Missing skills</h3>${chips(m.missing, "no")}<p>Add a missing skill only if you really have it.</p></div></div>`;
}

async function rankBulk() {
  const jd = $("#bulkJd").value.trim(), files = [...$("#bulkFiles").files];
  if (jd.length < 30 || !files.length) return toast("Add a job description and choose resumes.");
  bulkRows = []; const failed = [];
  for (const f of files) {
    try {
      const text = (await readFile(f)).trim();
      if (!text) throw new Error("empty");
      const r = NLP.analyze(text), m = NLP.matchJD(text, jd);
      bulkRows.push({ file: f.name, name: r.name, email: r.email, match: m.score, ats: r.score, missing: m.missing.join("; ") });
    } catch { failed.push(f.name); }
  }
  bulkRows.sort((a, b) => b.match - a.match || b.ats - a.ats);
  $("#csvBtn").disabled = !bulkRows.length;
  $("#bulkOut").innerHTML = `<div class="card glass table-wrap"><table><tr><th>Rank</th><th>Candidate</th><th>File</th><th>Match</th><th>ATS</th><th>Missing</th></tr>${bulkRows.map((r, i) => `<tr><td>${["🥇", "🥈", "🥉"][i] || i + 1}</td><td>${esc(r.name)}</td><td>${esc(r.file)}</td><td><b>${r.match}%</b></td><td>${r.ats}</td><td>${esc(r.missing || "—")}</td></tr>`).join("")}</table>${failed.length ? `<p>Could not read: ${esc(failed.join(", "))}</p>` : ""}</div>`;
}

function exportCSV() {
  // prefix formula characters so spreadsheet apps treat cells as text
  const cell = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const csv = [Object.keys(bulkRows[0]), ...bulkRows.map(Object.values)].map(r => r.map(cell).join(",")).join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  a.download = "ranking.csv"; a.click(); URL.revokeObjectURL(a.href);
}

function renderHistory() {
  $("#histList").innerHTML = store.get("hist", []).map((h, i) => `<p><button class="btn ghost" data-hist="${i}">Open</button> <b>${esc(h.name)}</b> · ATS ${+h.score} · ${esc(h.date)}</p>`).join("") || "<p>Nothing yet.</p>";
}

async function takeFile(f) {
  if (!f) return;
  try {
    toast("Reading file…");
    const text = (await readFile(f)).trim();
    if (!text) throw new Error("No text found. Scanned image PDFs are not supported.");
    $("#resumeText").value = text; analyze();
  } catch (e) { toast(e.message); }
}

$("#tabs").onclick = e => e.target.dataset.tab && show(e.target.dataset.tab);
$("#analyzeBtn").onclick = () => analyze();
$("#file").onchange = e => { takeFile(e.target.files[0]); e.target.value = ""; };
const drop = $("#drop");
["dragover", "dragleave", "drop"].forEach(ev => drop.addEventListener(ev, e => {
  e.preventDefault(); drop.classList.toggle("over", ev === "dragover");
  if (ev === "drop") takeFile(e.dataTransfer.files[0]);
}));
$$("[data-sample]").forEach(b => b.onclick = () => { $("#resumeText").value = SAMPLES[b.dataset.sample]; analyze(); });
$("#clearBtn").onclick = () => { $("#resumeText").value = ""; current = null; $("#results").hidden = true; $("#matchOut").innerHTML = ""; $("#paper").textContent = "Analyze a resume, then press “Write letter”."; renderJobs(); renderQuestions(); };
["jobSearch", "jobCat", "savedOnly"].forEach(id => $("#" + id).addEventListener("input", renderJobs));
$("#jobList").onclick = e => {
  const job = e.target.dataset.job; if (!job) return;
  const s = store.get("saved", []);
  store.set("saved", s.includes(job) ? s.filter(x => x !== job) : [...s, job]); renderJobs();
};
$("#matchBtn").onclick = renderMatch;
$("#bulkBtn").onclick = rankBulk;
$("#csvBtn").onclick = exportCSV;
$("#clBtn").onclick = writeLetter;
$("#clCopy").onclick = () => navigator.clipboard.writeText($("#paper").innerText).then(() => toast("Copied!"), () => toast("Select the text and copy it."));
$("#histList").onclick = e => { const i = e.target.dataset.hist; if (i !== undefined) { $("#resumeText").value = store.get("hist", [])[i].text; analyze(false); show("analyze"); } };
$("#histClear").onclick = () => { store.set("hist", []); renderHistory(); };
const themes = ["aurora", "sunset", "matrix"];
let theme = Math.max(0, themes.indexOf(store.get("theme", "aurora")));
document.documentElement.dataset.theme = themes[theme];
$("#themeBtn").onclick = () => { theme = (theme + 1) % 3; document.documentElement.dataset.theme = themes[theme]; store.set("theme", themes[theme]); };
[...new Set(JOBS.map(j => j.cat))].forEach(c => $("#jobCat").add(new Option(c, c)));
const all = Object.values(SKILLS).flat().map(s => s.split("|")[0]).slice(0, 30);
$("#marquee").innerHTML = chips(all) + chips(all);
renderJobs(); renderQuestions(); renderHistory();

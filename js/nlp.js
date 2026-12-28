// Classical NLP: tokenizing, stop words, stemming, skill extraction (NER by dictionary), TF-IDF, cosine similarity.
const NLP = (() => {
  const STOP = new Set("a an the and or but if of to in on for with at by from as is are was were be been being this that these those it its i you he she we they them our your my me us will would can could should may might have has had do does did not no so than then too very such using used use work working experience years year role team job candidate looking required skills including etc also well strong good knowledge ability".split(" "));
  const stem = w => w.length < 5 ? w : w.replace(/(ization|ational)$/, "ize").replace(/(ments|ment|ings|ing|edly|ed|ies|es|s)$/, m => m === "ies" ? "y" : "");
  const words = t => (t.toLowerCase().match(/[a-z][a-z0-9+#.]*[a-z0-9+#]|[a-z]/g) || []);
  const tokens = t => words(t).filter(w => w.length > 1 && !STOP.has(w)).map(stem);
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const has = (text, term) => new RegExp("(^|[^a-z0-9+#])" + reEsc(term.toLowerCase()) + "(?![a-z0-9+#])", "i").test(text);

  function extractSkills(text) {
    const found = {};
    for (const [cat, list] of Object.entries(SKILLS))
      for (const entry of list) {
        const [name, ...aliases] = entry.split("|");
        // a bare "r" or "go" is ordinary English, so require the upper-case form or an alias
        const exact = name === "R" ? /(^|[\s,(])R(?=[,)\n]|$)/m.test(text) : name === "Go" ? /(^|[\s,(])Go(?=[,)\n]|$)/m.test(text) : has(text, name);
        if (exact || aliases.some(a => has(text, a))) (found[cat] ||= []).push(name);
      }
    return found;
  }

  function tfidf(docs) {
    const tok = docs.map(tokens), df = {};
    tok.forEach(d => new Set(d).forEach(w => df[w] = (df[w] || 0) + 1));
    return tok.map(d => {
      const v = Object.create(null);
      d.forEach(w => v[w] = (v[w] || 0) + 1);
      for (const w in v) v[w] = v[w] / d.length * (Math.log((1 + docs.length) / (1 + df[w])) + 1);
      return v;
    });
  }
  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (const k in a) { na += a[k] ** 2; if (k in b) dot += a[k] * b[k]; }
    for (const k in b) nb += b[k] ** 2;
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  function topKeywords(text, n = 30) {
    const c = new Map();
    words(text.replace(/\S+@\S+|\S+\.com\S*/g, " ")).filter(w => w.length > 2 && !STOP.has(w) && !/@|\.com/.test(w)).forEach(w => c.set(w, (c.get(w) || 0) + 1));
    return [...c].sort((a, b) => b[1] - a[1]).slice(0, n);
  }

  function analyze(text) {
    const skills = extractSkills(text), all = Object.values(skills).flat();
    const email = text.match(/[\w.+-]+@[\w-]+\.[\w.]+/)?.[0] || "";
    const phone = text.match(/(\+?\d[\d\s-]{8,}\d)/)?.[0] || "";
    const name = (text.split("\n").map(s => s.trim()).find(Boolean) || "Candidate").slice(0, 40);
    const count = words(text).length;
    const sections = ["summary|objective|profile", "skills", "experience|internship", "education", "projects"].filter(s => new RegExp("^\\s*(\\w+\\s+)?(" + s + ")\\b", "im").test(text));
    const verbs = (text.match(/\b(built|developed|designed|led|created|improved|automated|deployed|managed|launched|optimized|analyzed|implemented|reduced|increased|delivered)\b/gi) || []).length;
    const metrics = (text.match(/\d+\s?%|\b\d+\+?\s(users|students|hours|reviews|clients|reports|projects)\b/gi) || []).length;
    const years = +(text.match(/(\d+)\+?\s+years?/i)?.[1] || 0);
    const parts = {
      "Contact details": [(email ? 6 : 0) + (phone ? 4 : 0) + (/linkedin|github/i.test(text) ? 5 : 0), 15],
      "Sections": [sections.length * 4, 20],
      "Skills": [Math.min(25, all.length * 2.5), 25],
      "Action verbs": [Math.min(15, verbs * 3), 15],
      "Measurable results": [Math.min(15, metrics * 5), 15],
      "Length": [count >= 250 && count <= 900 ? 10 : count >= 80 ? 6 : 2, 10]
    };
    const score = Math.round(Object.values(parts).reduce((s, [v]) => s + v, 0));
    const tips = [];
    if (!email || !phone) tips.push("Add a clear email address and phone number at the top.");
    if (!/linkedin|github/i.test(text)) tips.push("Add your LinkedIn and GitHub links.");
    if (sections.length < 5) tips.push("Use standard headings: Summary, Skills, Experience, Projects, Education.");
    if (verbs < 5) tips.push("Start bullet points with action verbs such as Built, Led, Improved.");
    if (metrics < 3) tips.push("Show impact with numbers, e.g. “reduced load time by 40%”.");
    if (count < 250) tips.push(`Your resume has ${count} words. Add detail to projects and experience.`);
    if (count > 900) tips.push("Shorten the resume to one or two pages.");
    if (/responsible for|worked on/i.test(text)) tips.push("Replace “responsible for” / “worked on” with what you achieved.");
    if (!tips.length) tips.push("Great resume! Tailor the keywords to each job description.");
    return { text, name, email, phone, skills, all, count, years, parts, score, tips };
  }

  function rankJobs(r) {
    const vec = tfidf([r.text, ...JOBS.map(j => j.title + " " + j.skills.join(" ") + " " + j.desc)]);
    return JOBS.map((j, i) => {
      const matched = j.skills.filter(s => r.all.includes(s)), missing = j.skills.filter(s => !r.all.includes(s));
      const score = Math.round(matched.length / j.skills.length * 85 + Math.min(1, cosine(vec[0], vec[i + 1]) * 2.5) * 15);
      return { ...j, matched, missing, score };
    }).sort((a, b) => b.score - a.score);
  }

  function matchJD(resume, jd) {
    const want = Object.values(extractSkills(jd)).flat(), mine = Object.values(extractSkills(resume)).flat();
    const [a, b] = tfidf([resume, jd]);
    const sim = cosine(a, b);
    const matched = want.filter(s => mine.includes(s)), missing = want.filter(s => !mine.includes(s));
    const skillPart = want.length ? matched.length / want.length : null;
    const textPart = Math.min(1, sim * 2);
    const score = Math.round(100 * (skillPart === null ? textPart : skillPart * .7 + textPart * .3));
    return { score, sim, matched, missing };
  }
  return { tokens, stem, extractSkills, tfidf, cosine, topKeywords, analyze, rankJobs, matchJD };
})();
if (typeof module !== "undefined") module.exports = NLP;

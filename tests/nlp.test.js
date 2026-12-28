const fs = require("fs"), path = require("path"), assert = require("assert"), test = require("node:test");
const src = f => fs.readFileSync(path.join(__dirname, "../js", f), "utf8").replace(/if \(typeof module.*$/m, "");
const { NLP, SAMPLES } = new Function(src("data.js") + src("nlp.js") + ";return {NLP, SAMPLES}")();
test("extracts skills and aliases", () => {
  const s = Object.values(NLP.extractSkills("Built with reactjs, sklearn and postgres")).flat();
  assert.deepStrictEqual(s.sort(), ["PostgreSQL", "React", "Scikit-learn"]);
});
test("does not confuse Java with JavaScript or 'go' with Go", () => {
  assert.deepStrictEqual(Object.values(NLP.extractSkills("I go to JavaScript meetups")).flat(), ["JavaScript"]);
});
test("recommends sensible roles", () => {
  assert.match(NLP.rankJobs(NLP.analyze(SAMPLES[0]))[0].title, /Data|ML|NLP/);
  assert.match(NLP.rankJobs(NLP.analyze(SAMPLES[1]))[0].title, /Frontend|Full Stack/);
});
test("JD match reports gaps", () => {
  const m = NLP.matchJD(SAMPLES[0], "Need Python, Spark and SQL");
  assert.deepStrictEqual(m.missing, ["Spark"]);
  assert.ok(m.score > 40 && m.score <= 100);
});

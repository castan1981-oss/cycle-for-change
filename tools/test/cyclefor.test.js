// /cyclefor/: the OK → the private queue (never a public issue; form privacy Phase 3, Dec 13, 2026), and the page saying
// exactly what the release file says.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs"), path = require("path");
const O = require("../../netlify/functions/lib/ok-queue.js");
const { handle, postLink } = O;

const ROOT = path.join(__dirname, "..", "..");
const NOW = Date.parse("2026-12-13T22:00:00Z");
const data = (d = {}) => ({ cycle_for: "my mom", name: "Sam", instagram: "@sam.rides", post_link: "", email: "sam@example.com",
  age_ok: "yes", people_ok: "yes", use_ok: "yes", release: "cyclefor-v1", agreed_at: "2026-10-12T15:04:00.000Z", ...d });
const accept = (d, id = "nf6a0b1c2d3e4f5061728394a5") => O.accept(data(d), "form", id, NOW);

test("a full OK keeps what Robert needs and never the email", () => {
  const a = accept({});
  assert.ok(a.ok && a.item);
  const it = a.item;
  assert.deepStrictEqual([it.name, it.answer, it.instagram, it.release, it.state, it.clip], ["Sam", "my mom", "sam.rides", "cyclefor-v1", "new", false]);
  assert.ok(!/example\.com|sam@/.test(JSON.stringify(it)), "no email in the queue");
});
test("a missing box, the honeypot, or no way to find the video keeps nothing", () => {
  assert.strictEqual(accept({ age_ok: "" }).ok, false);
  assert.strictEqual(accept({ people_ok: undefined }).ok, false);
  assert.strictEqual(accept({ use_ok: "no" }).ok, false);
  assert.ok(accept({ "bot-field": "x" }).bot);
  assert.strictEqual(accept({ instagram: "" }).ok, false);
  assert.strictEqual(accept({ cycle_for: " " }).ok, false);
  assert.strictEqual(accept({}, "../evil").ok, false);
});
test("a clip sent with the OK is noted, never linked", () => {
  const a = accept({ instagram: "", video: { filename: "clip.mp4", url: "https://netlify-forms.example/secret" } });
  assert.ok(a.ok && a.item.clip === true);
  assert.ok(!/secret/.test(JSON.stringify(a.item)));
});
test("links, emails and phones come out of what people typed", () => {
  const a = accept({ cycle_for: "my kids www.spam.com 480-555-1212", name: "Jo a@b.co" });
  assert.ok(!/spam|555|a@b/.test(a.item.answer + a.item.name), a.item.answer);
});
test("handles and post links are read the way people paste them", () => {
  assert.strictEqual(handle("@sam.rides"), "sam.rides");
  assert.strictEqual(handle("https://www.instagram.com/sam.rides/?hl=en"), "sam.rides");
  assert.strictEqual(handle("not a handle!"), "");
  assert.strictEqual(postLink("instagram.com/reel/C9xYz123AbC/?igsh=1"), "https://www.instagram.com/reel/C9xYz123AbC/");
  assert.strictEqual(postLink("https://evil.example/p/abc"), "");
});
test("the page says exactly what data/releases/cyclefor-v2.md says", () => {
  const text = (s) => s.replace(/<[^>]+>/g, " ").replace(/^\s*-\s+/gm, " ").replace(/\s+/g, " ").trim();
  const md = fs.readFileSync(path.join(ROOT, "data/releases/cyclefor-v2.md"), "utf8").split("<!-- release:start -->")[1].split("<!-- release:end -->")[0];
  const html = fs.readFileSync(path.join(ROOT, "cfc-site/cyclefor/index.html"), "utf8");
  const body = html.match(/<div class="cf-release-body" data-release="cyclefor-v2">([\s\S]*?)<\/div>/)[1];
  assert.strictEqual(text(body), text(md));
  assert.match(html, /name="release" value="cyclefor-v2"/);
});
test("the Netlify form names every field the page sends", () => {
  const html = fs.readFileSync(path.join(ROOT, "cfc-site/cyclefor/index.html"), "utf8");
  const form = html.match(/<form[^>]*name="cycle-for"[\s\S]*?<\/form>/)[0];
  for (const f of ["release", "agreed_at", "page", "ok_id", "cycle_for", "name", "instagram", "post_link", "email", "video", "age_ok", "people_ok", "use_ok", "bot-field"])
    assert.match(form, new RegExp(`name="${f}"`), f);
});
test("the page sends the OK's words to the private queue on the same id as the form, never the email or the clip", () => {
  const js = fs.readFileSync(path.join(ROOT, "cfc-site/cyclefor/cyclefor.js"), "utf8");
  assert.match(js, /fd\.append\("ok_id", okid\)/);
  const send = js.slice(js.indexOf('fetch("/api/ok"'), js.indexOf("showDone(f.cycle_for"));
  assert.match(send, /ok_id: okid/);
  assert.ok(!/email|video|blob/.test(send), "the queue copy carries no email and no clip");
  const pull = fs.readFileSync(path.join(ROOT, "tools/cyclefor-pull.js"), "utf8");
  assert.ok(!/\/issues|api\.github\.com/.test(pull), "never a GitHub issue");
});

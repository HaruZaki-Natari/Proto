let lang = "en";
try {
  if (localStorage.getItem("af.lang") === "th") lang = "th";
} catch {}
function languageName() {
  return lang === "th" ? "ไทย" : "English";
}
function languagePage() {
  page(
    "ภาษา",
    btn("English", "setLanguage('en')", lang === "en", 37) +
      btn("ไทย", "setLanguage('th')", lang === "th", 37),
    !playing,
  );
}
function setLanguage(v) {
  lang = v;
  try {
    localStorage.setItem("af.lang", v);
  } catch {}
  previousHud = hotState = "";
  staticLanguage();
  if (playing) resume();
  else titleScreen();
}
function tr(s) {
  if (lang === "th" || typeof s !== "string" || !/[ก-๛]/.test(s)) return s;
  if (Object.prototype.hasOwnProperty.call(english, s)) return english[s];
  return s.replace(/[ก-๛]+/g, (word) => english[word] ?? word);
}
function named(s) {
  return '<span translate="no">' + esc(s) + "</span>";
}
function translatePanel(root) {
  if (!root?.childNodes || lang === "th") return;
  function visit(node) {
    if (node.nodeType === 3) {
      let v = tr(node.nodeValue);
      if (v !== node.nodeValue) node.nodeValue = v;
      return;
    }
    if (node.getAttribute?.("translate") === "no") return;
    for (let attr of ["aria-label", "placeholder"])
      if (node.hasAttribute?.(attr))
        node.setAttribute(attr, tr(node.getAttribute(attr)));
    if (node.childNodes) for (let child of node.childNodes) visit(child);
  }
  visit(root);
}
const staticWords = [];
function staticLanguage() {
  if (!document.documentElement) return;
  document.documentElement.lang = lang;
  if (!staticWords.length) {
    for (let id of [
      "questBtn",
      "bagBtn",
      "rollBtn",
      "runBtn",
      "editor",
      "skip",
      "splash",
    ]) {
      let it = document.createTreeWalker($(id), 4);
      while (it.nextNode())
        if (/[ก-๛]/.test(it.currentNode.nodeValue))
          staticWords.push([it.currentNode, it.currentNode.nodeValue]);
    }
  }
  for (let [node, original] of staticWords) node.nodeValue = tr(original);
  $("radar").setAttribute("aria-label", tr("แผนที่"));
}

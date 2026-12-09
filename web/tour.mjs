const $ = (id) => document.getElementById(id);
const stops = [...document.querySelectorAll(".stop")];
const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
for (const kind of [...new Set(stops.map((a) => a.dataset.kind))].sort())
  $("type").add(new Option(kind, kind));
function match() {
  const terms = fold($("where").value).trim().split(/\s+/);
  for (const a of stops)
    a.hidden = Boolean(
      ($("type").value && a.dataset.kind !== $("type").value) ||
      !terms.every((t) => fold(a.dataset.search).includes(t)),
    );
  const found = stops.filter((a) => !a.hidden);
  $("matches").textContent =
    found.length +
    " of " +
    stops.length +
    " stops" +
    (found.length ? "" : " · Try a city or clear the filters.");
  $("any").disabled = !found.length;
  $("any").onclick = () =>
    found[Math.floor(Math.random() * found.length)]?.click();
}
$("where").oninput = $("type").onchange = match;
$("all").onclick = () => {
  $("where").value = $("type").value = "";
  match();
  $("where").focus();
};
$("tour-controls").hidden = false;
window.addEventListener("pageshow", match);
match();

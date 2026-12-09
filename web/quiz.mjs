import { demos, deal, badge } from "./model.mjs";
const $ = (id) => document.getElementById(id),
  dialog = $("quiz"),
  root = new URL(document.body.dataset.base, location.href);
let cards = [],
  i = 0,
  score = 0,
  missed = [];
function setup(d) {
  let a = document.createElement("a");
  a.href = new URL(d.slug + "/#v=" + d.preset.slice(1).join(","), root);
  a.textContent = "Try " + d.short + " with these settings";
  return a;
}
function begin(seed) {
  cards = deal(demos, seed);
  i = score = 0;
  missed = [];
  show();
}
function show() {
  const done = i === cards.length,
    d = cards[i];
  $("quiz-step").textContent = done
    ? "Round complete"
    : "Prediction " + (i + 1) + " of " + cards.length;
  $("quiz-title").textContent = done
    ? "You got " + score + " of " + cards.length + "."
    : d.question;
  $("quiz-topic").textContent = done
    ? missed.length
      ? "Explore the ones you missed."
      : "Try changing the conditions in any of these experiments."
    : d.short + " · " + d.field + " — " + d.hook;
  $("quiz-options").replaceChildren();
  // Give route questions a starting map without revealing the heavy-traffic result.
  if (!done && d.slug === "detour") {
    const map = document.createElement("div");
    map.className = "board";
    map.innerHTML =
      '<svg viewBox="0 0 520 265" aria-label="Both routes with ordinary costs">' +
      d.draw([1])[0] +
      '</svg><small style="color:white">Starting layout with every step costing one minute. The detour takes 20 ordinary steps. The short route uses 10 ordinary and two gold steps.</small>';
    $("quiz-options").append(map);
  }
  $("reveal").replaceChildren();
  $("advance").hidden = !done;
  $("advance").textContent = done
    ? "Play another five"
    : i === cards.length - 1
      ? "See score"
      : "Next prediction";
  if (done) {
    for (const x of missed.length ? missed : cards)
      $("quiz-options").append(setup(x));
  } else
    d.answers.forEach((a, j) => {
      const b = document.createElement("button");
      b.textContent = a;
      b.onclick = () => {
        for (const button of $("quiz-options").querySelectorAll("button"))
          button.disabled = true;
        const right = j === d.correct;
        if (right) score++;
        else missed.push(d);
        const [pic, summary, legend] = d.draw(d.preset.slice(1));
        $("reveal").innerHTML =
          (d.slug === "galaxy-rotation"
            ? '<p>Adapted from <a href="https://astroweb.cwru.edu/SPARC/MassModels_Lelli2016c.mrt">SPARC Table 2</a> · Lelli, McGaugh and Schombert (2016) · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Find DDO154 at R = 5.92 kpc.</p>'
            : "") +
          "<p><strong>" +
          (right ? "Exactly. " : "Answer · " + d.answers[d.correct] + ". ") +
          "</strong>" +
          d.answer +
          '</p><div class="board"><svg viewBox="0 0 520 265" aria-hidden="true">' +
          pic +
          '</svg><div class="readout">' +
          summary +
          '</div><div class="key">' +
          legend +
          "</div></div><p>" +
          badge(d.kind) +
          "</p>";
        $("reveal").append(setup(d));
        $("advance").hidden = false;
        $("advance").focus({ preventScroll: true });
      };
      $("quiz-options").append(b);
    });
  $("quiz-title").focus({ preventScroll: true });
  dialog.scrollTop = 0;
}
$("advance").onclick = () => {
  if (i === cards.length) begin(Date.now());
  else {
    i++;
    show();
  }
};
$("quiz-open").onclick = () => {
  $("run").textContent === "Pause" && $("run").click();
  dialog.showModal();
  begin(Math.floor(Date.now() / 86400000));
};
$("quiz-close").onclick = () => dialog.close();
if (location.hash === "#five") $("quiz-open").click();

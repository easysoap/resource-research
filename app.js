const $ = (id) => document.getElementById(id);
const catOf = (id) => CATEGORIES.find((c) => c.id === id);
// 받침이 있으면 '은', 없으면 '는' (괄호 속 설명은 빼고 판단)
const withTopic = (name) => {
  const word = name.replace(/\(.*\)/, "");
  return word + ((word.charCodeAt(word.length - 1) - 0xac00) % 28 ? "은" : "는");
};

/* ---------- 자원 카드 ---------- */
function renderGrid(filter) {
  $("grid").innerHTML = RESOURCES.map((r, i) => {
    if (filter !== "all" && r.cat !== filter) return "";
    const c = catOf(r.cat);
    return `<button type="button" class="res" data-i="${i}">
      <img src="${r.photo.src}" alt="" loading="lazy">
      <span class="res-name">${r.name}</span>
      <span class="res-cat" style="background:${c.color}">${c.icon} ${c.name}</span>
    </button>`;
  }).join("");
}

$("tabs").innerHTML = [{ id: "all", name: "전체", icon: "🌏" }, ...CATEGORIES]
  .map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === "all"}">${c.icon} ${c.name}</button>`)
  .join("");

$("tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  $("tabs").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  renderGrid(b.dataset.cat);
});
renderGrid("all");

/* ---------- 자원 자세히 보기 ---------- */
const dialog = $("detail");

$("grid").addEventListener("click", (e) => {
  const b = e.target.closest(".res");
  if (!b) return;
  const r = RESOURCES[b.dataset.i];
  const c = catOf(r.cat);
  const fig = (src, cap) => `<figure><img src="${src}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
  $("dBody").innerHTML = `
    <div class="d-head">
      <span class="res-cat" style="background:${c.color}">${c.icon} ${c.name}</span>
      <h2 id="dName">${r.name}</h2>
    </div>
    <div class="d-photos">
      ${fig(r.photo.src, r.caption || r.name)}
      ${r.extra ? fig(r.extra.src, r.extra.caption) : ""}
    </div>

    <p class="rule">🔑 아래는 <b>단서</b>예요. 읽고 <b>내 말로 문장</b>을 만들어 적어요!</p>

    <section class="d-sheet">
      <span class="tag tag-sheet">📝 평가지에 적어요</span>
      <h3>이용되는 곳 단서</h3>
      <ul class="uses">${r.use.map(([icon, text]) => `<li><span>${icon}</span>${text}</li>`).join("")}</ul>
      <p class="write-tip">✍️ 단서를 골라 <b>“${withTopic(r.name)} ~ 이용됩니다.”</b>처럼 끝까지 써요.</p>
    </section>

    <section class="d-web">
      <span class="tag tag-web">🕸️ 생각 그물에 적어요</span>
      <dl>
        <div><dt>📍 어디서 얻을까?</dt><dd>${r.where}</dd></div>
        <div><dt>🧺 어떻게 얻을까?</dt><dd>${r.how}</dd></div>
        <div><dt>✨ 신기한 점</dt><dd>${r.fact.join("<br>")}</dd></div>
        <div><dt>🙋 나의 경험</dt><dd>${r.ask}</dd></div>
      </dl>
      <p class="write-tip">✍️ 칸마다 <b>“~합니다.”</b>로 끝나는 문장을 만들어요.</p>
    </section>`;
  dialog.showModal();
  dialog.scrollTop = 0;
});

$("dClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

/* ---------- 출처 ---------- */
$("credits").innerHTML =
  "<li>강물·지하수·석탄·철·열매·나무·바지 사진: 과학 5-2 교사용 지도서</li>" +
  RESOURCES.filter((r) => r.photo.page)
    .map((r) => `<li>${r.name}: <a href="${r.photo.page}" target="_blank" rel="noopener">${r.photo.by}, ${r.photo.lic} (위키미디어 공용)</a></li>`)
    .join("");

/* K.N. Bakers & Gifts - page behaviour */
{
const WA = "916398723298";
const PER_KG = 799;
const wa = t => `https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
const rs = n => "₹" + Number(n).toLocaleString("en-IN");
const $ = s => document.querySelector(s);

/* Products. To change a price, edit kn (ours), bl (Blinkit) and on (online bakery). null = not sold there. */
const items = [
  {n:"Chocolate cake", d:"Dark chocolate glaze with cream rosettes. Whole or by the piece.", img:"cake-chocolate.jpg", kn:449, bl:549, on:599, u:"500 g", c:"cakes"},
  {n:"Vanilla pastry", d:"Soft sponge, fresh cream and a cherry on top.", img:"cake-pastry.jpg", kn:55, bl:79, on:125, u:"per piece", c:"cakes"},
  {n:"Custom cake", d:"Your flavour, your size, your message. Design it below.", img:"cake-mousse.jpg", kn:799, bl:null, on:1199, u:"per kg", c:"cakes", from:1, link:"#cake"},
  {n:"Chocolate bars", d:"Dairy Milk, Silk and dark bars, kept cold in the fridge.", img:"chocolate-fridge.jpg", kn:80, bl:85, on:90, u:"Silk 60 g", c:"choc"},
  {n:"Chocolate gift boxes", d:"Wrapped and ready for birthdays and visits.", img:"gift-boxes.jpg", kn:349, bl:449, on:599, u:"per box", c:"choc gifts", from:1},
  {n:"Festive boxes", d:"Diwali and festival boxes, easy to carry and give.", img:"festive-boxes.jpg", kn:499, bl:649, on:899, u:"per box", c:"gifts", from:1},
  {n:"Soan papdi & gulab jamun", d:"Boxed mithai for guests and festival gifting.", img:"mithai.jpg", kn:165, bl:185, on:210, u:"soan papdi 500 g", c:"sweets gifts"},
  {n:"Namkeen & mixtures", d:"Navratan, nut cracker, aloo bhujia. Chai ke saath.", img:"namkeen.jpg", kn:120, bl:135, on:155, u:"bhujia 400 g", c:"sweets"},
  {n:"Toffees & candies", d:"Eclairs, toffees and candies, loose or packed.", img:"candy.jpg", kn:60, bl:75, on:95, u:"250 g mix", c:"sweets"}
];
$("#grid").innerHTML = items.map(it => {
  const ref = it.bl || it.on, refName = it.bl ? "Blinkit" : "online";
  const href = it.link || wa(`Hello K.N. Bakers, I want to order: ${it.n}. Price and pick-up time batayiye please.`);
  const ext = it.link ? "" : ' target="_blank" rel="noopener"';
  return `<li class="item" data-c="${it.c}">
    <img src="assets/${it.img}" alt="${it.n}" loading="lazy">
    <span class="price"><small>${it.from ? "from" : it.u}</small>${rs(it.kn)}</span>
    <h3>${it.n}</h3><p>${it.d}${it.from ? ` <span style="white-space:nowrap">(${it.u})</span>` : ""}</p>
    <div class="vs">${it.bl ? `<span>Blinkit <s>${rs(it.bl)}</s></span>` : ""}${it.on ? `<span>Online <s>${rs(it.on)}</s></span>` : ""}${ref > it.kn ? `<span class="save">${rs(ref - it.kn)} less than ${refName}</span>` : ""}</div>
    <a class="btn btn-pink" href="${href}"${ext}>Order</a></li>`;
}).join("");

const pct = (r, k) => (r - k) / r * 100;
const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
const bl = avg(items.filter(i => i.bl).map(i => pct(i.bl, i.kn)));
const on = avg(items.filter(i => i.on).map(i => pct(i.on, i.kn)));
$("#deal").innerHTML = `<b>About ${bl}% less than Blinkit</b><span>and ${on}% less than online bakeries on this list. No delivery charge, no handling fee.</span>`;

document.querySelectorAll(".chip").forEach(ch => ch.addEventListener("click", () => {
  document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === ch));
  document.querySelectorAll(".item").forEach(li => { li.hidden = !(ch.dataset.f === "all" || li.dataset.c.split(" ").includes(ch.dataset.f)); });
}));

/* Cake builder */
const flavours = [
  {n:"Chocolate", f:"#5a2e1d", b:"#3d1f16"},
  {n:"Vanilla", f:"#fff3dc", b:"#f2dba6"},
  {n:"Pineapple", f:"#f7d774", b:"#f2dba6"},
  {n:"Strawberry", f:"#f4a3b4", b:"#f2dba6"},
  {n:"Butterscotch", f:"#e3a957", b:"#f2dba6"},
  {n:"Black forest", f:"#3d1f16", b:"#5a2e1d", cherry:1}
];
const sizes = ["1", "1.5", "2", "3"];
$("#flavours").innerHTML = flavours.map((f, i) => `<label class="pick"><input type="radio" name="fl" value="${i}"${i ? "" : " checked"}><span><i style="background:${f.f}"></i>${f.n}</span></label>`).join("");
$("#sizes").innerHTML = sizes.map((s, i) => `<label class="pick"><input type="radio" name="kg" value="${s}"${i ? "" : " checked"}><span>${s} kg</span></label>`).join("");
const form = $("#slip");
function drawCake() {
  const f = flavours[form.fl.value], kg = parseFloat(form.kg.value);
  ["frost", "frost2"].forEach(id => $("#" + id).setAttribute("fill", f.f));
  ["body", "body2"].forEach(id => $("#" + id).setAttribute("fill", f.b));
  const two = kg >= 2;
  $("#tier2").toggleAttribute("hidden", !two);
  $("#candle").setAttribute("transform", two ? "translate(0,-46)" : "");
  $("#cherry1").toggleAttribute("hidden", !f.cherry || two); $("#cherry2").toggleAttribute("hidden", !f.cherry || two);
  const m = $("#msg").value.trim();
  $("#cakeText").textContent = m || "Happy Birthday";
  $("#cakeSum").textContent = `${kg} kg ${f.n.toLowerCase()} cake`;
  $("#est").textContent = `Starts at about ${rs(Math.round(kg * PER_KG))}. Final price on WhatsApp.`;
}
form.addEventListener("input", drawCake);
drawCake();

const d = new Date(), pad = n => String(n).padStart(2, "0");
const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
$("#dt").min = today;
const checks = {
  nm: () => $("#nm").value.trim().length > 1 || "Apna naam likhiye.",
  ph: () => /^[6-9]\d{9}$/.test($("#ph").value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")) || "10-digit mobile number chahiye.",
  dt: () => !$("#dt").value ? "Kis din chahiye?" : ($("#dt").value >= today || "Aaj ya aage ki date chuniye.")
};
const run = k => { const r = checks[k](), ok = r === true; $("#" + k).closest(".f").classList.toggle("bad", !ok); $("#" + k + "E").textContent = ok ? "" : r; $("#" + k).setAttribute("aria-invalid", !ok); return ok; };
Object.keys(checks).forEach(k => $("#" + k).addEventListener("blur", () => run(k)));
form.addEventListener("submit", e => {
  e.preventDefault();
  if (Object.keys(checks).map(run).includes(false)) { form.querySelector(".bad input").focus(); return; }
  const f = flavours[form.fl.value];
  const day = new Date($("#dt").value + "T12:00").toLocaleDateString("en-IN", {weekday: "long", day: "numeric", month: "long"});
  const lines = ["Hello K.N. Bakers, mujhe cake order karna hai.", "", `Flavour: ${f.n}`, `Size: ${form.kg.value} kg`];
  if ($("#msg").value.trim()) lines.push(`On the cake: ${$("#msg").value.trim()}`);
  lines.push(`Pick-up: ${day}`);
  if ($("#nt").value.trim()) lines.push(`Note: ${$("#nt").value.trim()}`);
  lines.push("", `Name: ${$("#nm").value.trim()}`, `Phone: ${$("#ph").value.replace(/\D/g, "").slice(-10)}`);
  const text = lines.join("\n");
  $("#msgOut").textContent = text;
  $("#waLink").href = wa(text);
  $("#ready").hidden = false;
  $("#ready").scrollIntoView({behavior: "smooth", block: "nearest"});
});

/* Photos */
const pics = [["cake-counter.jpg","the cake counter"],["chocolate-fridge.jpg","chocolate fridge, always cold"],["mithai.jpg","soan papdi and gulab jamun"],["candy.jpg","toffee wall"],["gift-boxes.jpg","gift boxes and noodles shelf"],["namkeen.jpg","namkeen corner"],["cake-pastry.jpg","vanilla pastries"],["festive-boxes.jpg","festival boxes"],["baking-mixes.jpg","custard and jelly for home baking"]];
const reel = $("#reel");
reel.innerHTML = pics.map(([s, c]) => `<figure><img src="assets/${s}" alt="${c}" loading="lazy"><figcaption>${c}</figcaption></figure>`).join("");
const step = dir => reel.scrollBy({left: dir * (reel.querySelector("figure").offsetWidth + 16), behavior: "smooth"});
$("#prev").addEventListener("click", () => step(-1)); $("#next").addEventListener("click", () => step(1));
reel.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });

/* Menu, misc */
const nav = $("#nav"), mb = $("#menuBtn");
mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); mb.setAttribute("aria-label", o ? "Close menu" : "Open menu"); });
nav.addEventListener("click", e => { if (e.target.closest("a")) { nav.classList.remove("open"); mb.setAttribute("aria-expanded", false); } });
$("#waHello").href = wa("Hello K.N. Bakers!");
$("#yr").textContent = d.getFullYear();
}

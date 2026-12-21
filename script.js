// Boshlang'ich so'zlar (birinchi marta ochilganda ko'rinadi)
const boshlangich = [
  { inglizcha: "apple", ozbekcha: "olma" },
  { inglizcha: "book", ozbekcha: "kitob" },
  { inglizcha: "friend", ozbekcha: "do'st" },
  { inglizcha: "water", ozbekcha: "suv" },
  { inglizcha: "school", ozbekcha: "maktab" },
  { inglizcha: "teacher", ozbekcha: "o'qituvchi" },
  { inglizcha: "house", ozbekcha: "uy" },
  { inglizcha: "city", ozbekcha: "shahar" }
];

// Elementlar
const karta = document.getElementById("karta");
const oldEl = document.getElementById("old");
const orqaEl = document.getElementById("orqa");
const oqim = document.getElementById("oqim");
const bilimlar = document.getElementById("bilimlar");
const royxat = document.getElementById("royxat");
const soni = document.getElementById("soni");
const forma = document.getElementById("forma");
const yonalishTugma = document.getElementById("yonalish");

// Holat: kartalar brauzer xotirasidan o'qiladi
let kartalar = JSON.parse(localStorage.getItem("kartalar")) ||
  boshlangich.map((k, i) => ({ id: i + 1, ...k, bilaman: false }));
let joriy = 0;
let teskari = false; // false: ingliz -> o'zbek

function saqlash() {
  localStorage.setItem("kartalar", JSON.stringify(kartalar));
}

// Joriy kartani ekranga chiqarish
function kartaniChizish() {
  karta.classList.remove("aylangan");

  if (kartalar.length === 0) {
    oldEl.textContent = "Karta yo'q";
    orqaEl.textContent = "Pastdan yangi karta qo'shing";
    oqim.textContent = "0 / 0";
  } else {
    if (joriy >= kartalar.length) joriy = 0;
    const k = kartalar[joriy];
    oldEl.textContent = teskari ? k.ozbekcha : k.inglizcha;
    orqaEl.textContent = teskari ? k.inglizcha : k.ozbekcha;
    oqim.textContent = `${joriy + 1} / ${kartalar.length}`;
  }
  bilimlar.textContent = `Bilaman: ${kartalar.filter(k => k.bilaman).length}`;
}

// Pastdagi ro'yxatni chizish
function royxatniChizish() {
  royxat.innerHTML = "";
  soni.textContent = `(${kartalar.length})`;

  kartalar.forEach(k => {
    const li = document.createElement("li");

    const juft = document.createElement("span");
    juft.className = "juft";
    juft.textContent = `${k.inglizcha} — ${k.ozbekcha}`;

    const belgi = document.createElement("span");
    belgi.className = "belgi";
    belgi.textContent = k.bilaman ? "✓" : "";

    const ochirish = document.createElement("button");
    ochirish.className = "ochirish";
    ochirish.textContent = "×";
    ochirish.setAttribute("aria-label", `${k.inglizcha} kartasini o'chirish`);
    ochirish.addEventListener("click", () => {
      kartalar = kartalar.filter(x => x.id !== k.id);
      saqlash();
      hammasiniChizish();
    });

    li.append(juft, belgi, ochirish);
    royxat.appendChild(li);
  });
}

function hammasiniChizish() {
  kartaniChizish();
  royxatniChizish();
}

// Harakatlar
function keyingi() {
  if (kartalar.length === 0) return;
  joriy = (joriy + 1) % kartalar.length;
  kartaniChizish();
}

function oldingi() {
  if (kartalar.length === 0) return;
  joriy = (joriy - 1 + kartalar.length) % kartalar.length;
  kartaniChizish();
}

function belgilash(bildimi) {
  if (kartalar.length === 0) return;
  kartalar[joriy].bilaman = bildimi;
  saqlash();
  royxatniChizish();
  keyingi();
}

karta.addEventListener("click", () => karta.classList.toggle("aylangan"));
document.getElementById("keyingi").addEventListener("click", keyingi);
document.getElementById("oldingi").addEventListener("click", oldingi);
document.getElementById("bilaman").addEventListener("click", () => belgilash(true));
document.getElementById("bilmayman").addEventListener("click", () => belgilash(false));

// Aralashtirish (Fisher-Yates usuli)
document.getElementById("aralashtir").addEventListener("click", () => {
  for (let i = kartalar.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [kartalar[i], kartalar[j]] = [kartalar[j], kartalar[i]];
  }
  joriy = 0;
  saqlash();
  hammasiniChizish();
});

// Yo'nalishni almashtirish
yonalishTugma.addEventListener("click", () => {
  teskari = !teskari;
  yonalishTugma.textContent = teskari
    ? "Yo'nalish: o'zbek → ingliz"
    : "Yo'nalish: ingliz → o'zbek";
  kartaniChizish();
});

// Natijani nolga tushirish
document.getElementById("qaytadan").addEventListener("click", () => {
  kartalar.forEach(k => (k.bilaman = false));
  joriy = 0;
  saqlash();
  hammasiniChizish();
});

// Yangi karta qo'shish
forma.addEventListener("submit", e => {
  e.preventDefault();
  const ing = document.getElementById("inglizcha").value.trim();
  const uz = document.getElementById("ozbekcha").value.trim();
  if (ing === "" || uz === "") return;

  kartalar.push({ id: Date.now(), inglizcha: ing, ozbekcha: uz, bilaman: false });
  forma.reset();
  document.getElementById("inglizcha").focus();
  saqlash();
  hammasiniChizish();
});

// Klaviatura: ← → va Space (yozayotganda ishlamaydi)
document.addEventListener("keydown", e => {
  if (e.target.tagName === "INPUT") return;
  if (e.key === "ArrowRight") keyingi();
  else if (e.key === "ArrowLeft") oldingi();
  else if (e.key === " " && e.target !== karta) {
    e.preventDefault();
    karta.classList.toggle("aylangan");
  }
});

hammasiniChizish();

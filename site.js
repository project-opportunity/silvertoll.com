// Launch switch. Paste the verified Google Play listing URL between the quotes.
const googlePlayURL = "";

const store = document.querySelector(".store");
if (googlePlayURL) {
  const primary = document.querySelector("#primary");
  store.href = primary.href = googlePlayURL;
  store.querySelector("[data-status]").textContent = "Get it on";
  primary.querySelector("use").setAttribute("href", "#play");
  primary.querySelector("span").textContent = "Google Play";
  const link = document.createElement("a");
  link.href = googlePlayURL;
  link.textContent = "Google Play";
  document.querySelector("#availability").replaceChildren("Get the Android edition on ", link, ".");
}

const menu = document.querySelector(".menu");
const nav = document.querySelector("#navigation");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector("header").addEventListener("focusout", event => {
  if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
});

function revealSection(hash) {
  const target = document.getElementById(hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
revealSection(location.hash);
window.addEventListener("hashchange", () => revealSection(location.hash));
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", () => revealSection(link.hash));
});

// Follow the four navigation destinations, including a linked rule or FAQ.
const sections = [...nav.querySelectorAll("a")].reverse().map(link => ({
  link, section: document.querySelector(link.hash)
}));
function markSection() {
  const active = sections.find(item => item.section.getBoundingClientRect().top <= innerHeight / 3);
  for (const item of sections) {
    if (item === active) item.link.setAttribute("aria-current", "location");
    else item.link.removeAttribute("aria-current");
  }
}
markSection();
window.addEventListener("scroll", markSection, {passive: true});

// Manual navigation only. Swipes leave vertical scrolling and pinch zoom intact.
function bindControls(container, surface, step) {
  container.querySelector(".previous").addEventListener("click", () => step(-1));
  container.querySelector(".next").addEventListener("click", () => step(1));
  container.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let start;
  surface.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  surface.addEventListener("touchend", event => {
    if (!start || window.visualViewport?.scale > 1) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(end.clientY - start.clientY)) {
      step(dx > 0 ? -1 : 1);
    }
    start = null;
  }, {passive: true});
}

const scene = document.querySelector(".scene");
const switcher = document.querySelector(".switcher");
const slides = [
  {src: "assets/cover.webp", alt: "Conrad and his companions beneath Castle Kamen."},
  {src: "assets/black-pines.webp", alt: "Mara leads Conrad and Davor along a snowbound track."},
  {src: "assets/saint-vlast.webp", alt: "The party meets a monk at the snowy abbey gate."},
  {src: "assets/orsava.webp", alt: "The map of Orsava marks the party’s position at the river crossing."}
];
let current = 0;
function updateScene() {
  const art = slides[current];
  document.querySelector("#scene-name").textContent = art.alt + " ";
  switcher.querySelector("b").textContent = String(current + 1).padStart(2, "0");
  switcher.style.setProperty("--progress", (current + 1) * 100 / slides.length + "%");
  const next = new Image();
  const index = current;
  next.alt = "";
  next.className = "reveal";
  next.onload = () => {
    if (current !== index) return;
    scene.dataset.slide = index;
    scene.querySelector("img").replaceWith(next);
  };
  next.src = art.src;
}
document.querySelector("#scene-name").textContent = slides[0].alt + " ";
bindControls(switcher, document.querySelector(".hero"), step => {
  current = (current + step + slides.length) % slides.length;
  updateScene();
});
switcher.hidden = false;

const viewer = document.querySelector("dialog");
const pictures = [...document.querySelectorAll(".zoom")];
let openedFrom;
let selected;
function showPicture(index) {
  selected = (index + pictures.length) % pictures.length;
  const trigger = pictures[selected];
  const image = viewer.querySelector("img");
  image.src = trigger.href;
  image.alt = trigger.querySelector("img").alt;
  viewer.querySelector("#caption").textContent = trigger.nextElementSibling.textContent;
}
if (viewer.showModal) {
  pictures.forEach((trigger, index) => trigger.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openedFrom = trigger;
    showPicture(index);
    viewer.showModal();
  }));
  bindControls(viewer, viewer.querySelector("img"), step => showPicture(selected + step));
  viewer.querySelector(".close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target === viewer || event.target.matches(".viewer")) viewer.close();
  });
  viewer.addEventListener("close", () => openedFrom.focus({preventScroll: true}));
}

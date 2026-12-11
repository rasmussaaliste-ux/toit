const streetKitchen = { id: "street", name: "Tänavaköök", address: "Näidise tn 1, Tartu" };
const pastaKitchen = { id: "pasta", name: "Pasta & Pott", address: "Näidise tn 2, Tartu" };
const bowlKitchen = { id: "bowl", name: "Kauss & Kahvel", address: "Näidise tn 3, Tartu" };

const offers = [
  { restaurant: streetKitchen, price: 4.50, calories: 690, image: "images/kana-wrap.webp" },
  { restaurant: pastaKitchen, price: 5.20, calories: 860, image: "images/penne.webp" },
  { restaurant: bowlKitchen, price: 6.40, calories: 970, image: "images/riisikauss.webp" },
  { restaurant: streetKitchen, price: 4.20, calories: 650, image: "images/juustuburger.webp" },
  { restaurant: streetKitchen, price: 5.80, calories: 900, image: "images/kebab.webp" },
  { restaurant: pastaKitchen, price: 6.90, calories: 1080, image: "images/pitsa.webp" },
  { restaurant: streetKitchen, price: 2.90, calories: 430, image: "images/friikartulid.webp" },
  { restaurant: bowlKitchen, price: 4.90, calories: 620, image: "images/pannkoogid.webp" },
  { restaurant: bowlKitchen, price: 5.60, calories: 820, image: "images/burrito.webp" }
];

const search = document.querySelector("#search");
const sort = document.querySelector("#sort");
const list = document.querySelector("#offer-list");
const count = document.querySelector("#result-count");
const emptyState = document.querySelector("#empty-state");
const template = document.querySelector("#offer-template");
const menuRestaurant = document.querySelector("#menu-restaurant");
const homeMenuItems = document.querySelector("#home-menu-items");
const defaultSort = document.querySelector("#default-sort");
const language = document.querySelector("#language");
const darkMode = document.querySelector("#dark-mode");
const themeColor = document.querySelector('meta[name="theme-color"]');
const settingsStatus = document.querySelector("#settings-status");
const views = [...document.querySelectorAll("[data-view]")];
const navLinks = document.querySelectorAll(".bottom-nav a");
const localeCodes = { et: "et-EE", ru: "ru-RU", en: "en-GB" };
const ranking = {
  price: (a, b) => a.price - b.price,
  calories: (a, b) => b.calories - a.calories,
  value: (a, b) => pricePer100Kcal(a) - pricePer100Kcal(b)
};

let copy;
let locale;
let euros;
let pluralRules;

function createCard(offer, name, description) {
  const card = template.content.cloneNode(true);
  card.querySelector(".offer-image").src = offer.image;
  card.querySelector(".restaurant").textContent = offer.restaurant.name;
  card.querySelector(".dish").textContent = name;
  card.querySelector(".price").textContent = euros.format(offer.price);
  card.querySelector(".calories").textContent = offer.calories + " " + copy.kcal;
  card.querySelector(".unit-price").textContent = euros.format(pricePer100Kcal(offer));
  card.querySelector(".unit-label").textContent = copy.unitCost;
  card.querySelector(".address-label").textContent = copy.sampleAddress;
  card.querySelector(".address").textContent = offer.restaurant.address;
  card.querySelector(".description").textContent = description;
  card.querySelector("summary").setAttribute("aria-label", copy.restaurantInfo + " · " + offer.restaurant.name);
  card.querySelector(".summary-label").textContent = copy.restaurantInfo;
  card.querySelector(".price-label").textContent = copy.cost;
  card.querySelector(".energy-label").textContent = copy.energy;
  const menuLink = card.querySelector(".offer-menu-link");
  menuLink.textContent = copy.viewMenu;
  menuLink.addEventListener("click", () => {
    menuRestaurant.value = offer.restaurant.id;
    renderHomeMenu();
  });
  return card;
}

function renderOffers() {
  const words = search.value.trim().toLocaleLowerCase(locale).split(/\s+/);
  const matches = offers.map((offer, index) => {
    const [name, description] = copy.dishes[index];
    return { offer, name, description, originalName: translations.et.dishes[index][0] };
  }).filter(({ offer, name, originalName }) => {
    const text = [name, originalName, offer.restaurant.name, offer.restaurant.address].join(" ").toLocaleLowerCase(locale);
    return words.every((word) => text.includes(word));
  });
  matches.sort((a, b) => ranking[sort.value](a.offer, b.offer));
  list.replaceChildren(...matches.map(({ offer, name, description }) => createCard(offer, name, description)));
  const plural = copy.count[pluralRules.select(matches.length)] ?? copy.count.other;
  count.textContent = plural.replace("{n}", matches.length);
  emptyState.hidden = matches.length > 0;
}

function renderHomeMenu() {
  const dishes = offers.map((offer, index) => ({ ...offer, name: copy.dishes[index][0] }))
    .filter((offer) => offer.restaurant.id === menuRestaurant.value);
  renderMenuRows(homeMenuItems, dishes, copy, euros);
}

function showView() {
  const activeView = views.find((view) => location.hash === "#" + view.id) ?? views[0];
  for (const view of views) {
    view.hidden = view !== activeView;
  }
  for (const link of navLinks) {
    if (link.hash === "#" + activeView.id) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }
  if (activeView.id === "kaart") {
    showStreetMap();
  }
  return activeView;
}

function readPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
    settingsStatus.textContent = copy.saved;
  } catch {
    settingsStatus.textContent = copy.temporary;
  }
}

function applyLanguage() {
  copy = translations[language.value];
  locale = localeCodes[language.value];
  euros = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });
  pluralRules = new Intl.PluralRules(locale);
  document.documentElement.lang = language.value;
  document.title = copy.title;
  for (const element of document.querySelectorAll("[data-i18n]")) {
    element.textContent = copy[element.dataset.i18n];
  }
  for (const element of document.querySelectorAll("[data-i18n-label]")) {
    element.setAttribute("aria-label", copy[element.dataset.i18nLabel]);
  }
  search.placeholder = copy.placeholder;
  renderOffers();
  renderHomeMenu();
  updateMapLanguage(copy, euros);
}

function applyTheme() {
  document.documentElement.dataset.theme = darkMode.checked ? "dark" : "light";
  themeColor.content = darkMode.checked ? "#111517" : "#ffffff";
  updateMapAppearance();
}

const sortPreferenceKey = "t0it-default-sort";
const languagePreferenceKey = "t0it-language";
const themePreferenceKey = "t0it-dark-mode";

for (const restaurant of [streetKitchen, pastaKitchen, bowlKitchen]) {
  menuRestaurant.add(new Option(restaurant.name, restaurant.id));
}
menuRestaurant.addEventListener("change", renderHomeMenu);

defaultSort.replaceChildren(...Array.from(sort.options, (option) => option.cloneNode(true)));
const savedSort = readPreference(sortPreferenceKey);
if (Object.hasOwn(ranking, savedSort)) {
  sort.value = savedSort;
}
defaultSort.value = sort.value;
defaultSort.addEventListener("change", () => {
  sort.value = defaultSort.value;
  renderOffers();
  savePreference(sortPreferenceKey, defaultSort.value);
});

const savedLanguage = readPreference(languagePreferenceKey);
if (Object.hasOwn(translations, savedLanguage)) {
  language.value = savedLanguage;
}
language.addEventListener("change", () => {
  applyLanguage();
  savePreference(languagePreferenceKey, language.value);
});

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let savedTheme = readPreference(themePreferenceKey);
darkMode.checked = savedTheme === null ? systemTheme.matches : savedTheme === "true";
darkMode.addEventListener("change", () => {
  savedTheme = String(darkMode.checked);
  applyTheme();
  savePreference(themePreferenceKey, savedTheme);
});
systemTheme.addEventListener("change", ({ matches }) => {
  if (savedTheme === null) {
    darkMode.checked = matches;
    applyTheme();
  }
});

applyTheme();
applyLanguage();
showView();

window.addEventListener("hashchange", () => {
  const activeView = showView();
  if (location.hash === "#otsing" || location.hash === "#menuud") {
    document.getElementById(location.hash.slice(1)).scrollIntoView();
  } else {
    activeView.querySelector("h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
});

search.addEventListener("input", renderOffers);
sort.addEventListener("change", renderOffers);
document.querySelector("#clear-search").addEventListener("click", () => {
  search.value = "";
  renderOffers();
  search.focus();
});

if (window.isSecureContext && "serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.warn("T0iT service worker registration failed.", error);
  });
}

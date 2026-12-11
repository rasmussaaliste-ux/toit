const places = [
  {
    name: "McDonald’s", address: "Turu 6, Tartu", point: [58.3748, 26.7323],
    menu: [
      { dish: "cheeseburger", price: 2.40, calories: 305 },
      { dish: "fries", price: 2.70, calories: 335 }
    ]
  },
  {
    name: "Hesburger Lõunakeskus", address: "Ringtee 75, Tartu", point: [58.3575, 26.6802],
    menu: [
      { dish: "doubleBurger", price: 5.20, calories: 685 },
      { dish: "chickenWrap", price: 4.70, calories: 519 }
    ]
  },
  {
    name: "Crepp", address: "Rüütli 16, Tartu", point: [58.38191, 26.72126],
    menu: [
      { dish: "savoryCrepe", price: 7.50, calories: 560 },
      { dish: "sweetCrepe", price: 6.00, calories: 455 }
    ]
  },
  {
    name: "Krempel", address: "Rüütli 12, Tartu", point: [58.38153, 26.72147],
    menu: [
      { dish: "eggSandwich", price: 6.50, calories: 490 },
      { dish: "granola", price: 5.80, calories: 395 }
    ]
  },
  {
    name: "V Café", address: "Riia 2, Tartu", point: [58.37669, 26.72888],
    menu: [
      { dish: "caesarSalad", price: 8.90, calories: 575 },
      { dish: "chocolateCake", price: 4.80, calories: 440 }
    ]
  },
  {
    name: "Spargel", address: "Kalevi 13, Tartu", point: [58.37464, 26.72854],
    menu: [
      { dish: "vegetableBowl", price: 8.50, calories: 545 },
      { dish: "soup", price: 5.40, calories: 375 }
    ]
  },
  {
    name: "Karlova Kohvik", address: "Tähe 63, Tartu", point: [58.36668, 26.72956],
    menu: [
      { dish: "cinnamonBun", price: 3.50, calories: 405 },
      { dish: "milkCoffee", price: 3.20, calories: 140 }
    ]
  },
  {
    name: "Trikster Tihane", address: "Kastani 42, Tartu", point: [58.37099, 26.71580],
    menu: [
      { dish: "chickenBurger", price: 9.40, calories: 675 },
      { dish: "sweetPotatoFries", price: 4.90, calories: 350 }
    ]
  }
].map((place, index) => ({ ...place, number: index + 1 }));

const mapContainer = document.querySelector("#restaurant-map");
const placeName = document.querySelector("#place-name");
const placeAddress = document.querySelector("#place-address");
const placeLink = document.querySelector("#place-link");
const placePanel = document.querySelector("#place-panel");
const placeMenu = document.querySelector("#place-menu");
const placeMenuItems = document.querySelector("#place-menu-items");
const placeList = document.querySelector("#place-list");
const placeCount = document.querySelector("#place-count");
const placeSearch = document.querySelector("#place-search");
const mapStatus = document.querySelector("#map-status");
const mapRetry = document.querySelector("#map-retry");
const zoomIn = document.querySelector("#map-zoom-in");
const zoomOut = document.querySelector("#map-zoom-out");
const mapReset = document.querySelector("#map-reset");

let streetMap;
let roadLayer;
let roadScript;
let markerLayer;
let selectedPlace = places[0];
let visiblePlaces = places;
let mapCopy = translations.et;
let mapPrices;

const overview = L.latLngBounds([58.353, 26.669], [58.389, 26.749]);
const limits = L.latLngBounds([58.343, 26.635], [58.407, 26.786]);
const neighborhoods = [
  ["Tähtvere", [58.387, 26.695]],
  ["Kesklinn", [58.3835, 26.731]],
  ["Tammelinn", [58.364, 26.696]],
  ["Karlova", [58.361, 26.731]]
];

function asSearchText(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[’']/g, "");
}

function updatePlaceDetails() {
  placePanel.hidden = !selectedPlace;
  placeMenu.hidden = !selectedPlace;
  if (!selectedPlace) {
    return;
  }
  placeName.textContent = selectedPlace.name;
  placeAddress.textContent = selectedPlace.address;
  const [latitude, longitude] = selectedPlace.point;
  const url = new URL("https://www.openstreetmap.org/");
  url.searchParams.set("mlat", latitude);
  url.searchParams.set("mlon", longitude);
  url.hash = ["map=17", latitude, longitude].join("/");
  placeLink.href = url.href;
  const dishes = selectedPlace.menu.map((dish) => ({ ...dish, name: mapCopy.mapDishes[dish.dish] }));
  renderMenuRows(placeMenuItems, dishes, mapCopy, mapPrices);
}

function updatePlaceList() {
  const plurals = new Intl.PluralRules(document.documentElement.lang);
  const text = mapCopy.placeCount[plurals.select(visiblePlaces.length)] ?? mapCopy.placeCount.other;
  placeCount.textContent = visiblePlaces.length ? text.replace("{n}", visiblePlaces.length) : mapCopy.noPlaces;
  const entries = visiblePlaces.map((place) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.place = place.number;

    const number = document.createElement("span");
    number.className = "place-number";
    number.textContent = place.number;
    number.setAttribute("aria-hidden", "true");
    const details = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = place.name;
    const address = document.createElement("span");
    address.textContent = place.address;
    details.append(name, address);

    button.append(number, details);
    button.addEventListener("click", () => {
      selectPlace(place, true);
      placeName.focus({ preventScroll: true });
      placePanel.scrollIntoView({ block: "nearest" });
    });
    row.append(button);
    return row;
  });
  placeList.replaceChildren(...entries);
  updatePlaceSelection();
}

function updatePlaceSelection() {
  for (const button of placeList.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.place) === selectedPlace?.number));
  }
}

function selectPlace(place, zoomToPlace) {
  selectedPlace = place;
  updatePlaceDetails();
  updatePlaceSelection();
  if (zoomToPlace) {
    streetMap.setView(place.point, Math.max(streetMap.getZoom(), 16), { animate: false });
  }
  renderMarkers();
}

function renderMarkers() {
  if (!streetMap) {
    return;
  }
  zoomIn.disabled = streetMap.getZoom() >= streetMap.getMaxZoom();
  zoomOut.disabled = streetMap.getZoom() <= streetMap.getMinZoom();
  markerLayer.clearLayers();
  const bounds = streetMap.getBounds();
  const groups = [];
  for (const place of visiblePlaces.filter((entry) => bounds.contains(entry.point))) {
    const pixel = streetMap.latLngToContainerPoint(place.point);
    const nearby = groups.find((group) => group.pixel.distanceTo(pixel) < 44);
    if (nearby) {
      nearby.places.push(place);
    } else {
      groups.push({ pixel, places: [place] });
    }
  }

  for (const group of groups) {
    const members = group.places;
    const grouped = members.length > 1;
    const area = L.latLngBounds(members.map((place) => place.point));
    const label = grouped ? mapCopy.cluster.replace("{n}", members.length) : members[0].name;
    const badge = document.createElement("span");
    badge.textContent = grouped ? members.length + "+" : members[0].number;
    const classes = ["map-pin"];
    if (grouped) classes.push("map-cluster");
    if (members.includes(selectedPlace)) classes.push("map-pin-selected");
    const icon = L.divIcon({ className: classes.join(" "), html: badge, iconSize: [44, 44] });
    const marker = L.marker(area.getCenter(), { icon, title: label, autoPanOnFocus: false });
    marker.on("add", () => {
      const element = marker.getElement();
      element.setAttribute("aria-label", label);
      element.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          marker.fire("click");
        }
      });
    });
    marker.on("click", () => {
      if (grouped) {
        streetMap.fitBounds(area, { padding: [32, 32], maxZoom: 18, animate: false });
      } else {
        selectPlace(members[0], false);
        markerLayer.eachLayer((updated) => {
          if (updated.options.title === label) updated.getElement().focus({ preventScroll: true });
        });
      }
    });
    marker.addTo(markerLayer);
  }
}

function updateMapLanguage(copy, prices) {
  mapCopy = copy;
  mapPrices = prices;
  updatePlaceDetails();
  updatePlaceList();
  renderMarkers();
}

function updateMapAppearance() {
  if (roadLayer) {
    const styles = getComputedStyle(mapContainer);
    roadLayer.setStyle({ color: styles.getPropertyValue("--map-street").trim() });
  }
}

function drawRoadNetwork({ origin, scale, paths }) {
  const lines = paths.map((line) => {
    const points = [];
    for (let index = 0; index < line.length; index += 2) {
      points.push([origin[0] + line[index] / scale, origin[1] + line[index + 1] / scale]);
    }
    return points;
  });
  roadLayer = L.polyline(lines, { interactive: false, weight: 1.15, opacity: 0.9, smoothFactor: 0.8 })
    .addTo(streetMap).bringToBack();
  updateMapAppearance();
}

function roadLoadFailed(error) {
  console.warn("T0iT road data could not be loaded.", error);
  roadScript.remove();
  roadScript = null;
  mapStatus.hidden = false;
}

function loadRoadNetwork() {
  if (roadScript) {
    return;
  }
  mapStatus.hidden = true;
  // A classic relative script also loads when the prototype is opened as local files.
  roadScript = document.createElement("script");
  roadScript.src = "./tartu-walk-network.js";
  roadScript.addEventListener("load", () => {
    try {
      drawRoadNetwork(globalThis.tartuWalkNetwork);
    } catch (error) {
      roadLoadFailed(error);
    }
  }, { once: true });
  roadScript.addEventListener("error", roadLoadFailed, { once: true });
  document.head.append(roadScript);
}

function fitMapOverview() {
  streetMap.fitBounds(overview, { padding: [18, 18], animate: false });
}

function showStreetMap() {
  if (streetMap) {
    streetMap.invalidateSize({ pan: false });
    loadRoadNetwork();
    return;
  }
  streetMap = L.map(mapContainer, {
    preferCanvas: true, zoomControl: false, attributionControl: false,
    scrollWheelZoom: false, minZoom: 12, maxZoom: 18,
    maxBounds: limits, maxBoundsViscosity: 0.9
  });
  markerLayer = L.layerGroup().addTo(streetMap);
  for (const [name, point] of neighborhoods) {
    const text = document.createElement("span");
    text.textContent = name;
    const icon = L.divIcon({ className: "map-neighborhood", html: text, iconSize: [62, 16] });
    L.marker(point, { icon, interactive: false, keyboard: false, pane: "shadowPane" }).addTo(streetMap);
  }
  fitMapOverview();
  streetMap.on("moveend", renderMarkers);
  renderMarkers();
  loadRoadNetwork();
}

placeSearch.addEventListener("input", () => {
  const query = asSearchText(placeSearch.value.trim());
  visiblePlaces = places.filter((place) => asSearchText(place.name + " " + place.address).includes(query));
  if (!visiblePlaces.includes(selectedPlace)) {
    selectedPlace = visiblePlaces[0];
  }
  updatePlaceDetails();
  updatePlaceList();
  if (query && selectedPlace) {
    streetMap.fitBounds(L.latLngBounds(visiblePlaces.map((place) => place.point)), {
      padding: [34, 34], maxZoom: 16, animate: false
    });
  } else if (!query) {
    fitMapOverview();
  }
  renderMarkers();
});

zoomIn.addEventListener("click", () => streetMap.zoomIn());
zoomOut.addEventListener("click", () => streetMap.zoomOut());
mapRetry.addEventListener("click", loadRoadNetwork);
mapReset.addEventListener("click", () => {
  placeSearch.value = "";
  placeSearch.dispatchEvent(new Event("input"));
});

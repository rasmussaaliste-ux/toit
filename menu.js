function pricePer100Kcal({ price, calories }) {
  return price / calories * 100;
}

function renderMenuRows(list, dishes, strings, prices) {
  const template = document.querySelector("#menu-row-template");
  const rows = dishes.map((dish) => {
    const row = template.content.cloneNode(true);
    row.querySelector(".menu-dish").textContent = dish.name;
    row.querySelector(".menu-price").textContent = prices.format(dish.price);
    row.querySelector(".menu-energy").textContent = dish.calories + " " + strings.kcal;
    row.querySelector(".menu-unit-price").textContent =
      prices.format(pricePer100Kcal(dish)) + " / 100 " + strings.kcal;
    return row;
  });
  list.replaceChildren(...rows);
}

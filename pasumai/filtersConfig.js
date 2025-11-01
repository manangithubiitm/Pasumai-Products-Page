const rawFiltersData = `{
  "sortByFilter": {
    "id": 1,
    "name": "Sort By: Featured",
    "type": "radio",
    "items": ["Featured", "Latest", "Price Low to High", "Price High to Low", "Alphabetical (A-Z)", "Alphabetical (Z-A)"]
  },
  "middleFilters": [
    { "id": 2, "name": "Color", "type": "checkbox", "items": ["Black", "Red", "Blue", "Green"] },
    { "id": 3, "name": "Size", "type": "checkbox", "items": ["S", "M", "L", "XL", "XXL"] },
    { "id": 4, "name": "Quantity", "type": "checkbox", "items": [5, 10, 15, 20, "1kg", "5kg", "100ml", "500ml"] }
  ],
  "availabilityFilter": {
    "id": 5,
    "name": "Availability",
    "type": "checkbox",
    "items": ["Show Out of Stock"]
  }
}`;

export const filtersData = JSON.parse(rawFiltersData);
const { sortByFilter, middleFilters, availabilityFilter } = filtersData;

export const reverseFilterMap = {
  sortby: sortByFilter.id,
  [availabilityFilter.name.toLowerCase()]: availabilityFilter.id,
  ...middleFilters.reduce(
    (acc, f) => ({ ...acc, [f.name.toLowerCase()]: f.id }),
    {}
  ),
};

export const filterIdToNameMap = {
    [sortByFilter.id]: "Sortby",
    [availabilityFilter.id]: "availability",
    ...middleFilters.reduce(
      //Spread the object returned by reduce into this object
      (acc, f) => ({ ...acc, [f.id]: f.name.toLowerCase() }), //for each middle filter e.g: id 2 with name "Color" => {2: "color"}
      {} //initial value for reduce: empty object
    ),
};
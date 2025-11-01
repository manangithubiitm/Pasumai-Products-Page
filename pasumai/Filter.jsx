import { Plus, Minus } from "lucide-react";
import react, { useRef, useState, useEffect } from "react";
import { filtersData, filterIdToNameMap } from "./filtersConfig";
//Keep JSON as a string. A stringified JSON containing all your filter definitions (sort, color, size etc)

const { sortByFilter, middleFilters, availabilityFilter } = filtersData; //Pulling out individual pieces from the filtersData object so that it can be used directly

const FilterComponent = ({ selectedFilters, onFilterChange }) => {
  const isFirstRender = useRef(true); //track initial mount
  const filterNameMap = filterIdToNameMap;
  // Defines the component and accepts selectedFilters from the parent and onFilterChange a callback function to notify parent when filters update
  
  // This creates a simple map like: {1: "Sort by", 2: "color", 3: "size", 4: "quantity", 5: "availability"}
  const [openFilterIds, setopenFilterIds] = useState([]); // Keeps track of which filters are currently expanded (by their ID's)
  const [selectedItems, setSelectedItems] = useState(selectedFilters || {}); // Holds all selected filter values (eg: {2: ["Red"], 3: ["M", "L"]})

  // ✅ FIX: Synchronize internal state with parent prop when parent updates it from URL
  useEffect(() => {
    // Use the parent's source of truth (the prop) to update internal state.
    setSelectedItems(selectedFilters);
  }, [selectedFilters]);
  
  //Whenever user changes filters -> update parent + URL
  useEffect(() => {
    // Initial Mount block ; Check 1: This standard useRef pattern is a baseline block that ensures no URL logic runs 
    // during the very first time the component renders and its effects fire.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return; // Exit immediately on first official render
    }

    //Check 2: The core synchronization guard
    // This is the key part that prevents the problem during a refresh. It runs when the component is fully 
    // mounted (isFirstRender is now false), but the internal state (selectedItems) is simply an echo of the prop (selectedFilters).
    if (JSON.stringify(selectedItems) === JSON.stringify(selectedFilters)) {
        //Skip URL logic if the internal state is identical to the URL-derived prop state
        // We still need to call onFilterChange to update the parent's state
        // This ensures the sync that happens during the initial load doesn't trigger a URL rewrite.
        onFilterChange(selectedItems); //This is needed to maintain parent's filter state
        return; // Block 2: Skip the URL logic
    }

    // Update parent component instantly so Cards update Live
    onFilterChange(selectedItems);

    
    // Read current query parameters from URL
    const params = new URLSearchParams(window.location.search);
    // Remove old filter params that are in filterNameMap
    Object.values(filterNameMap).forEach((name) => params.delete(name));
    // Add selected new filters to URL, encoding them safely.
    // Example: {2: ["Red", "Blue"]} → color=Red,Blue.

    Object.entries(selectedItems)
      .filter(([_, values]) => values.length > 0)
      .forEach(([key, values]) => {
        const paramName = (filterNameMap[key] || key).toLowerCase();
        params.set(
          encodeURIComponent(paramName),
          values.map((v) => encodeURIComponent(v)).join(",")
        );
      });
    // Only run this line if the change was a genuine user interaction:
    params.delete("page");  //Now safe to delete
    
    const queryString = params.toString().replace(/%2C/g, ",");
    const newURL = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;

    //Update the browser URL dynamically (no page reload)
    window.history.pushState({}, "", newURL);
    //  Notify Pasumai products component that filters have changed. It manually triggers a custom event on the global window object.
    // Any component (i.e Pasumai products component) has the given line: window.addEventListener("filters-updated", handleFilterUpdate); will now
    // hear this event and run its callback (handleFilterUpdate)
    window.dispatchEvent(new Event("filters-updated"));
    // console.log("Updated Url:", newURL);
  }, [selectedItems]); //run everytime selected items changes

  //encodeURIComponent(...) : Always encode parts added to URL's --> encodes spaces => %20 , encodes &, = etc so they don't break the query format
  // Ex: encodeURIComponent("Show Out of Stock") => "Show%20Out%20Of%20Stock"

  //When you click a filter title, it toggles open/close (adds/removes the ID)
  const handleFilterClick = (id) => {
    setopenFilterIds((openIds) => {
      if (openIds.includes(id)) {
        // If filter is already open, remove it
        return openIds.filter((fid) => fid !== id);
      } else {
        return [...openIds, id];
      }
    });
  };

  // Toggles checkboxes on/off for multi-select filters (Color, Size etc)
  const handleCheckboxChange = (filterId, item) => {
    setSelectedItems((prev) => {
      const current = prev[filterId] || [];
      if (current.includes(item)) {
        return {
          ...prev,
          [filterId]: current.filter((i) => i !== item),
        };
      } else {
        return {
          ...prev,
          [filterId]: [...current, item],
        };
      }
    });
  };

  // Updates single choice filters (Sort-By)
  const handleRadioChange = (filterId, item) => {
    setSelectedItems((prev) => ({
      ...prev,
      [filterId]: [item],
    }));
  };

  // JSX Render section
  return (
    <div className="filter-box">
      {/* Div 1: Sort By */}
      <div className="sort-box common-css">
        <div
          onClick={() => handleFilterClick(sortByFilter.id)}
          className="common-margin"
        >
          <span>{sortByFilter.name}</span>
          {openFilterIds.includes(sortByFilter.id) ? (
            <Minus size={18} />
          ) : (
            <Plus size={18} />
          )}
        </div>
        {openFilterIds.includes(sortByFilter.id) && (
          <div className="common-css filter-items">
            {sortByFilter.items.map((item, index) => (
              <label key={index}>
                <input
                  type={sortByFilter.type}
                  name={`filter-${sortByFilter.id}`}
                  className="radio-style"
                  checked={(selectedItems[sortByFilter.id] || []).includes(
                    item
                  )}
                  onChange={() => handleRadioChange(sortByFilter.id, item)}
                />
                {item}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Div 2: Filters Header + middle filters */}
      {/* Dynamically renders all "middle" filters (loop)*/}
      {/* Each has collapsible sections and checkboxes */}
      <div className="filter-list common-css">
        <div className="filterheadertxt">
          <h4>Filters</h4>
        </div>
        {middleFilters.map((filter) => {
          const isOpen = openFilterIds.includes(filter.id);

          return (
            <div key={filter.id} className="common-margin filter-item0">
              {/* Filter Header */}
              <div
                onClick={() => handleFilterClick(filter.id)}
                className="common-margin"
              >
                <span>{filter.name}</span>
                {isOpen ? <Minus size={18} /> : <Plus size={18} />}
              </div>

              {/* Items as checkboxes */}
              {isOpen && (
                <div className="common-css filter-items">
                  {filter.items.map((item, index) => (
                    <label key={index}>
                      <input
                        type={filter.type}
                        checked={(selectedItems[filter.id] || []).includes(
                          item
                        )}
                        onChange={() => handleCheckboxChange(filter.id, item)}
                        className="radio-style"
                      />
                      {item}
                    </label>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Div 3: Availability */}
      <div className="sort-box common-css">
        <div
          onClick={() => handleFilterClick(availabilityFilter.id)}
          className="common-margin"
        >
          <span>{availabilityFilter.name}</span>
          {openFilterIds.includes(availabilityFilter.id) ? (
            <Minus size={18} />
          ) : (
            <Plus size={18} />
          )}
        </div>
        {openFilterIds.includes(availabilityFilter.id) && (
          <div className="common-css filter-items">
            {availabilityFilter.items.map((item, index) => (
              <label key={index}>
                <input
                  type={availabilityFilter.type}
                  checked={(
                    selectedItems[availabilityFilter.id] || []
                  ).includes(item)}
                  onChange={() =>
                    handleCheckboxChange(availabilityFilter.id, item)
                  }
                  className="radio-style"
                />

                {item}
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
export default FilterComponent;
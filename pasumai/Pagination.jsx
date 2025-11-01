// Reactivity is coming in form of reactive props that are changing which is your currentPage and selectedFilters
import React, { useEffect, useState } from "react";
import { filterIdToNameMap } from "./filtersConfig";
const PaginationComponent = ({
  currentPage,
  setCurrentPage,
  selectedFilters,
  totalProducts,
}) => {
  //Passing currentPage and setCurrentPage as props from PasumaiProducts component
  const productsPerPage = 12; //Each page contains 12 products/cards
  const totalPages = Math.round(totalProducts / productsPerPage); // noPages = Math.round(16.667) = 17
  
  const updateURL = (page) => {
    const params = new URLSearchParams(window.location.search); //URLSearchParams reads and manipulates the current query parameters from your URL. Ex: Current URL = /?color=blue&page=2
    // ✅ Preserve filters in URL
    Object.entries(selectedFilters).forEach(([key, value]) => {
      const paramKey = filterIdToNameMap[key];
      if (paramKey && value && value.length > 0) {
        // Set the filter, encoding values and joining with a comma
        params.set(
          encodeURIComponent(paramKey),
          value.map((v) => encodeURIComponent(v)).join(",")
        );
      } else if (paramKey) {
        // Delete the parameter if the filter is present but has no selected items
        params.delete(paramKey);
      }
    });

    //Clean URL for first page (no page=1 for the first page)
    // ✅ Only include page param if not first page
    if (page && page !== 1) {
      params.set("page", page);
    } else {
      params.delete("page"); // removes ?page=1
    }

    // ✅ Decode commas (%2C → ,)
    // It takes the query parameters you just built(params) and turning them into a clean human-readable form
    const queryString = params.toString(); // params is an instance of URLSearchParams and when you call .toString() on it, it converts all key-value pairs into a proper query string format.
    // params.toString(): --> "color=Red%2CBlue&Size=M"
    const decodedQuery = decodeURIComponent(queryString); //This line decodes the encoded parts of your URL back into a readable form: %20 - space, %2C - comma, %2F - /
    // queryString = "color=Red%2CBlue&size=M";
    // decodedQuery = "color=Red,Blue&size=M";
    const newURL = decodedQuery
      ? `${window.location.pathname}?${decodedQuery}`
      : window.location.pathname;
    // If decodedQuery is not empty(truthy), window.location.pathname is the part of URL without query params or hash
    // If the full URL is https://example.com/products?color=red&page=2 → window.location.pathname = /products
    // If there are no query parameters, decodedQuery will be empty: "". So this line runs: window.location.pathname
    window.history.pushState({}, "", newURL); //Updates the browser URL without page reloading. Keeps app in a single page state(SPA-friendly)
  };
  // Handle page changes. When a page is clicked, this updates the parent state (setCurrentPage). Then updates the URL
  const handlePageChange = (page) => {
    setCurrentPage(page);
    updateURL(page);
  };

  //Rendering the Pagination UI
  // If you're on first page, the "Prev" button is disabled
  // Dynamically renders all page numbers. Highlights the active page (classname = "active"). On click calls handlePageChange.
  // Disables "Next" on the last page or when there are no products.
  return (
    <ul className="pagination-box">
      <li
        className={`class-item ${currentPage === 1 ? "disabled" : ""}`}
        onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
      >
        <span className="page-link">Prev</span>
      </li>

      {[...Array(totalPages)].map((_, i) => (
        <li
          key={i + 1}
          className={`class-item ${currentPage === i + 1 ? "active" : ""}`}
          onClick={() => handlePageChange(i + 1)}
        >
          <span className="page-link">{i + 1}</span>
        </li>
      ))}

      <li
        className={`class-item ${
          currentPage === totalPages ? "disabled" : ""
        }`}
        onClick={() =>
          currentPage < totalPages && handlePageChange(currentPage + 1)
        }
      >
        <span className="page-link">Next</span>
      </li>
    </ul>
  );
};
export default PaginationComponent;
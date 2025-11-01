// File: PasumaiProducts.js

//Importing other components and data
import FilterComponent from "./Filter";
import HeaderComponent from "./Header";
import CardComponent from "./Cards";
import PaginationComponent from "./Pagination";
import productData from "./Data.json"; //Static JSON file containing all products
import { reverseFilterMap } from "./filtersConfig";
import SearchComponent from "./Search";
import react, { useState, useEffect } from "react"; // React core + hooks

//Main parent component
const PasumaiProducts = () => {
  const [selectedFilters, setSelectedFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;
  const [searchTerm, setSearchTerm] = useState(""); //for searching the item from the filtered products

  // ✅ Restore filters and page number from URL when component first mounts
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const restoredFilters = {};

    params.forEach((value, key) => {
      const filterName = key.toLowerCase();
      const filterId = reverseFilterMap[filterName];

      if (filterName !== "page" && filterId) {
        restoredFilters[filterId] = value.split(",");
      }
    });

    const pageFromURL = parseInt(params.get("page")) || 1;
    // console.log("On load page no:", pageFromURL);
    setSelectedFilters(restoredFilters);
    setCurrentPage(pageFromURL);
  }, []);

  // Scroll restoration
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  // ✅ Listen for filter changes from FilterComponent (filters-updated event)
  useEffect(() => {
    const handleFilterUpdate = () => {
      const params = new URLSearchParams(window.location.search);
      // FIX: Ensure a number is parsed, or default to 1 if null/invalid.
      const pageInURL = params.get("page");
      if (!pageInURL) {
        setCurrentPage(1);
      } else {
        const pageFromURL = parseInt(pageInURL) || 1;
        // console.log("New page url:", pageFromURL);
        setCurrentPage(pageFromURL);
      }
    };

    window.addEventListener("filters-updated", handleFilterUpdate);
    return () =>
      window.removeEventListener("filters-updated", handleFilterUpdate);
  }, []);

  // ✅ Filtering Logic based on color filter applied and searching product by its name
  const filteredProducts = productData.filter((product) => {
    // If color filter (ID 2) exists and has values
    if (selectedFilters[2] && selectedFilters[2].length > 0) {
      const productColor = product.variants.color.toLowerCase();
      const allowedColors = selectedFilters[2].map((v) => v.toLowerCase());
      if (!allowedColors.includes(productColor)) return false;
    }
    // Search logic
    // if (searchTerm && !product.name.toLowerCase().includes(searchTerm)) {
    //   // if (true && !true) return false --> if (false) return false that means it doesn't return false and code moves on
    //   return false; // ❌ name doesn't contain the search term and hence exclude it.
    // }
    return true; // ✅ Passed all rules and we keep the product in the list since neither of the filter rejected the product
  });

  const searchedProducts = searchTerm.trim()
    ? filteredProducts.filter((product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : filteredProducts;
  // ✅ Reset page if currentPage > total pages
  useEffect(() => {
    // Use Math.ceil to get the correct number of pages (e.g., 13 products / 12 per page = 1.08 -> 2 pages)
    const totalProducts = searchedProducts.length;
    const totalPages = Math.ceil(totalProducts / productsPerPage);
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1); // Update the URL to remove old page param

      const params = new URLSearchParams(window.location.search);
      params.delete("page");
      const queryString = params.toString();
      const newURL = queryString
        ? `${window.location.pathname}?${queryString}`
        : window.location.pathname;
      window.history.pushState({}, "", newURL);
    }
  }, [filteredProducts, currentPage]); // Added currentPage dependency to prevent loop if logic updates state on filter change

  // ✅ Pagination logic
  const lastIndex = currentPage * productsPerPage;
  const firstIndex = lastIndex - productsPerPage;
  const displayedProducts = searchedProducts.slice(firstIndex, lastIndex); //JSX render

  // let displayedProducts = [];
  // if (searchTerm.trim() === "") {
  //   displayedProducts = productsFit;
  // } else {
  //   if (currentPage === 1) {
  //     const globalSearchResults = filteredProducts.filter((product) =>
  //       product.name.toLowerCase().includes(searchTerm.toLowerCase())
  //     );
  //     displayedProducts = globalSearchResults.slice(0, productsPerPage);
  //   } else {
  //     displayedProducts = productsFit.filter((product) =>
  //       product.name.toLowerCase().includes(searchTerm.toLowerCase())
  //     );
  //   }
  // }
  
  return (
    <>
      <div className="box-container">
        <div className="product-header">
          <HeaderComponent />
        </div>
        <SearchComponent onSearchChange={setSearchTerm} />
        <div className="products-container">
          {/* Filter Section */}
          <div className="filter-container">
            <FilterComponent
              selectedFilters={selectedFilters}
              onFilterChange={setSelectedFilters}
            />
          </div>
          {/* Product Cards + Pagination */}
          <div className="card-container">
            <div className="product-cards">
              <CardComponent
                products={displayedProducts}
                currentPage={currentPage}
                productsPerPage={productsPerPage}
              />
            </div>
            <div className="pagination-container">
              <PaginationComponent
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                totalProducts={searchedProducts.length}
                productsPerPage={productsPerPage}
                selectedFilters={selectedFilters}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PasumaiProducts;

// import React, { useState } from "react";


const SearchComponent = ({onSearchChange}) => {
  
  const onChangeHandler = (e) => {
    const searchValue = e.target.value.toLowerCase();
    onSearchChange(searchValue); //Pass to parent

  };

    
  return (
    <>
      <div className="search-container">
        <input
          type="text"
          placeholder="Search products here"
          onChange={onChangeHandler}
        />
      </div>
    </>
  );
};
export default SearchComponent;

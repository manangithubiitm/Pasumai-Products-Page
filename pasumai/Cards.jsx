import { IndianRupee, Star } from "lucide-react";
import { useState, useEffect } from "react";

const CardComponent = ({ products, currentPage, productsPerPage }) => {


  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "15px" }}>
      {products.length > 0 ? (
        products.map((v, i) => (
          <ProductComponent
            product={v}
            key={i}
            cardNumber={(currentPage - 1) * productsPerPage + i + 1}
          />
        ))
      ) : (
        <p>No products found for selected filters.</p>
      )}
    </div>
  );
};
export default CardComponent;

const ProductComponent = ({ product, cardNumber }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <div className="product-image">
        <img src={product.img} alt={product.name} className="img-style" />
      </div>
      <p className="product-number">#{cardNumber}</p>
      <p className="product-description">{product.name}</p>
      <div className="product-rating grey">
        <span>
          <Star width={14} height={14} />
          <Star width={14} height={14} />
          <Star width={14} height={14} />
          <Star width={14} height={14} />
          <Star width={14} height={14} />
        </span>
        <span className="rating">{product.rating}</span>
      </div>
      <p className="product-price">
        <IndianRupee width={15} height={15} />
        {product.sellingPrice}
        <s>
          <span className="curr-symbol">
            <IndianRupee width={10} height={10} />
          </span>
          {product.originalPrice}
        </s>
        <small className="curr-symbol">&nbsp;&nbsp;{product.discount}</small>
      </p>
      <div className="btn-style">
        <button className="product-btn">Add to Cart</button>
      </div>
    </div>
  );
};
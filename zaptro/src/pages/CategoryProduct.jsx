import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { FaChevronLeft } from "react-icons/fa";
import ProductListView from "../components/ProductListView";
import Loader from "../components/common/Loader/Loader";
import { api } from "../lib/api";

export default function CategoryProduct() {
  const { category } = useParams();
  const navigate = useNavigate();
  // Results are keyed by category, so "loading" is derived (result belongs to
  // a different category) instead of being reset with setState in the effect.
  const [result, setResult] = useState({ category: null, products: [] });

  useEffect(() => {
    let active = true;

    api
      .productsByCategory(category)
      .then((products) => active && setResult({ category, products }))
      .catch(() => active && setResult({ category, products: [] }));

    window.scrollTo(0, 0);

    return () => {
      active = false;
    };
  }, [category]);

  if (result.category !== category) {
    return (
      <div className="flex items-center justify-center h-[300px] sm:h-[400px]">
        <Loader />
      </div>
    );
  }

  const searchData = result.products;

  return (
    <div>
      {searchData.length > 0 ? (
        <div className="max-w-6xl mx-auto mt-6 sm:mt-10 mb-10 px-3 sm:px-4">
          <button
            onClick={() => navigate("/")}
            className="bg-green-500 hover:bg-green-600 mb-4 sm:mb-6 text-white px-3 py-1.5 rounded-full cursor-pointer flex items-center gap-1 text-sm sm:text-base transition"
          >
            <FaChevronLeft size={18} /> Back
          </button>

          <div className="flex flex-col gap-4 sm:gap-6">
            {searchData.map((product) => (
              <ProductListView key={product.id} product={product} />
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[300px] sm:h-[400px] gap-4">
          <p className="text-gray-400 text-lg">No products found in this category.</p>
          <button
            onClick={() => navigate("/")}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full flex items-center gap-1 transition"
          >
            <FaChevronLeft size={18} /> Back
          </button>
        </div>
      )}
    </div>
  );
}

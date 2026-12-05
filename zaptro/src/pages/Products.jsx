import { useData } from "../context/useData";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import FilterSection from "../components/FilterSection";
import ProductCard from "../components/ProductCard";
import Pagination from "../components/Pagination";
import Loader from "../components/common/Loader/Loader";

const NoResults = lazy(() => import("../components/NoResults"));

const PAGE_SIZE = 8;

const Products = () => {
  const { data, fetchAllProducts } = useData();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [brand, setBrand] = useState("All");
  const [priceRange, setPriceRange] = useState([0, 5000]);
  const [page, setPage] = useState(1);

  const [showFilters, setShowFilters] = useState(false);

  // Every filter change returns to page 1 — otherwise a search made while on
  // page 5 can leave you looking at an empty page despite having matches.
  const handleSearchChange = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handlePriceRangeChange = (range) => {
    setPriceRange(range);
    setPage(1);
  };

  const handlecategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  const handleBrandChange = (e) => {
    setBrand(e.target.value);
    setPage(1);
  };

  const filteredData = useMemo(() => {
    const query = search.toLowerCase();
    const categoryLc = String(category).toLowerCase();
    const brandLc = String(brand).toLowerCase();

    return data?.filter(
      (item) =>
        String(item.title).toLowerCase().includes(query) &&
        (category === "All" || String(item.category).toLowerCase() === categoryLc) &&
        (brand === "All" || String(item.brand).toLowerCase() === brandLc) &&
        item.price >= priceRange[0] &&
        item.price <= priceRange[1]
    );
  }, [data, search, category, brand, priceRange]);

  const dynamicPage = Math.ceil((filteredData?.length ?? 0) / PAGE_SIZE);

  useEffect(() => {
    fetchAllProducts();
    window.scrollTo(0, 0);
  }, [fetchAllProducts]);

  const filterProps = {
    search,
    setSearch: handleSearchChange,
    category,
    handlecategoryChange,
    brand,
    handleBrandChange,
    priceRange,
    setPriceRange: handlePriceRangeChange,
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 pt-4 sm:pt-6 pb-10">
        {data?.length > 0 ? (
          <div className="flex flex-col md:flex-row gap-5 md:gap-8 relative">

            {/* MOBILE FILTER BUTTON */}
            <div className="md:hidden flex justify-end mt-3">
              <button
                onClick={() => setShowFilters(true)}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-full transition"
              >
                ☰ Filters
              </button>
            </div>

            {/* DESKTOP FILTER SIDEBAR */}
            <div className="hidden md:block">
              <FilterSection {...filterProps} />
            </div>

            {/* MOBILE FILTER DRAWER */}
            {showFilters && (
              <div className="fixed inset-0 bg-black/40 z-50 flex justify-end">
                <div className="bg-[#07170f] w-[280px] h-full p-4 overflow-y-auto">

                  <div className="flex justify-between items-center mb-3">
                    <h2 className="font-bold text-lg text-white">Filters</h2>
                    <button
                      onClick={() => setShowFilters(false)}
                      className="text-xl font-bold text-white"
                    >
                      ✕
                    </button>
                  </div>

                  <FilterSection
                    {...filterProps}
                    closeMobileFilters={() => setShowFilters(false)}
                  />
                </div>
              </div>
            )}

            {/* PRODUCTS */}
            {filteredData?.length > 0 ? (
              <div className="flex flex-col items-center w-full">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 mt-4 sm:mt-10 w-full">
                  {filteredData
                    .slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
                    .map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                </div>

                <Pagination
                  pageHandler={setPage}
                  page={page}
                  dynamicPage={dynamicPage}
                />
              </div>
            ) : (
              <div className="flex flex-col justify-center items-center w-full min-h-[300px] sm:min-h-[500px]">
                <Suspense fallback={<Loader />}>
                  <NoResults />
                </Suspense>
                <p className="text-gray-400 mt-2">No products match your filters.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center items-center h-[60vh]">
            <Loader />
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;

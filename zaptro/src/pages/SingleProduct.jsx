import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Breadcrums from "../components/Breadcrums";
import Loader from "../components/common/Loader/Loader";
import { IoCartOutline } from "react-icons/io5";
import { useCart } from "../context/useCart";
import { useData } from "../context/useData";
import { api } from "../lib/api";

const SingleProduct = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { data } = useData();
  const [quantity, setQuantity] = useState(1);
  const [fetched, setFetched] = useState({ id: null, product: null, error: false });

  // Coming from the product grid, the product is already in memory — render
  // it immediately instead of waiting on a network round-trip.
  const listed = data?.find((p) => String(p.id) === id);
  const hasListed = Boolean(listed);

  useEffect(() => {
    if (hasListed) return;
    let active = true;

    api
      .product(id)
      .then((product) => active && setFetched({ id, product, error: false }))
      .catch(() => active && setFetched({ id, product: null, error: true }));

    return () => {
      active = false;
    };
  }, [id, hasListed]);

  const singleProduct = listed ?? (fetched.id === id ? fetched.product : null);
  const failed = !singleProduct && fetched.id === id && fetched.error;

  if (failed) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <p className="text-gray-400 text-lg">Product not found.</p>
        <Link
          to="/products"
          className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full transition"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  if (!singleProduct) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <Loader />
      </div>
    );
  }

  return (
    <div className="px-3 sm:px-4 pb-6 md:px-0">
      <Breadcrums title={singleProduct.title} />

      <div className="max-w-6xl mx-auto md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10">
        <div className="w-full flex justify-center">
          <img
            src={singleProduct.thumbnail}
            alt={singleProduct.title}
            width={500}
            height={500}
            fetchPriority="high"
            className="rounded-xl sm:rounded-2xl w-full max-w-md md:max-w-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-4 sm:gap-6">
          <h1 className="text-lg sm:text-2xl md:text-3xl font-bold text-white">
            {singleProduct.title}
          </h1>

          <div className="text-gray-300 font-semibold text-xs sm:text-sm">
            {singleProduct.brand?.toUpperCase()} /{" "}
            {singleProduct.category?.toUpperCase()} / Stock:{" "}
            {singleProduct.stock}
          </div>

          <p className="text-lg sm:text-xl font-bold text-green-400">
            ${singleProduct.price}
          </p>

          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            {singleProduct.description}
          </p>

          <div className="flex items-center gap-3">
            <label htmlFor="quantity" className="text-sm font-medium text-gray-300">
              Quantity:
            </label>
            <input
              id="quantity"
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 sm:w-20 bg-white/10 border border-white/20 text-white rounded-lg px-3 py-1 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          <div className="flex gap-4 mt-2 sm:mt-4">
            <button
              className="text-white px-5 sm:px-6 flex gap-2 py-2 text-sm sm:text-lg bg-green-500 hover:bg-green-600 transition rounded-full w-full sm:w-auto justify-center"
              onClick={() => addToCart(singleProduct, quantity)}
            >
              <IoCartOutline className="w-5 h-5 sm:w-6 sm:h-6" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleProduct;

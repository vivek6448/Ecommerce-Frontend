import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useData } from "../context/useData";
import { useMediaQuery } from "../hooks/useMediaQuery";
import Catagory from "./Catagory.jsx";

const SLIDE_COUNT = 7;
const AUTOPLAY_MS = 2500;
const SLIDE_HEIGHT = "min-h-[420px] md:min-h-[600px]";

const arrowClasses =
  "absolute top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-10 h-10 rounded-full text-white cursor-pointer transition-transform duration-[250ms] hover:scale-110";
const arrowStyle = {
  background: "linear-gradient(135deg, #6a11cb, #2575fc)",
  boxShadow: "0 6px 14px rgba(0,0,0,0.3)",
};

// Lightweight replacement for react-slick (+ slick-carousel CSS, ~22 KB gz):
// a CSS-transform track with autoplay and prev/next arrows.
const Carousel = () => {
  const { data, fetchAllProducts } = useData();
  const navigate = useNavigate();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    fetchAllProducts();
  }, [fetchAllProducts]);

  const slides = data?.slice(0, SLIDE_COUNT) ?? [];
  const count = slides.length;

  // `index` is a dependency so a manual arrow click restarts the timer.
  useEffect(() => {
    if (count < 2 || reduceMotion) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [count, index, reduceMotion]);

  const go = (step) => setIndex((i) => (i + step + count) % count);

  return (
    <div>
      {count === 0 ? (
        // Reserve the slide's height while products load to avoid layout shift.
        <div className={`bg-black/20 ${SLIDE_HEIGHT}`} aria-hidden="true" />
      ) : (
        <section
          className="relative overflow-hidden"
          aria-roledescription="carousel"
          aria-label="Featured products"
        >
          <div
            className={`flex ${reduceMotion ? "" : "transition-transform duration-500 ease-out"}`}
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((item, i) => (
              <div
                key={item.id}
                className="w-full shrink-0 bg-black/20"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={i !== index}
                inert={i !== index}
              >
                <div className={`flex flex-col-reverse md:flex-row gap-6 md:gap-10 justify-center items-center px-4 py-8 md:py-10 ${SLIDE_HEIGHT}`}>
                  <div className="space-y-3 md:space-y-6 text-center md:text-left px-2">
                    <h3 className="text-green-500 font-semibold text-xs md:text-sm">
                      Powering Your World
                    </h3>

                    <h1 className="text-white font-bold text-base sm:text-lg md:text-xl uppercase line-clamp-2 max-w-full md:max-w-[500px] mx-auto md:mx-0">
                      {item.title}
                    </h1>

                    <p className="text-gray-400 text-sm md:text-base line-clamp-3 max-w-full md:max-w-[500px] mx-auto md:mx-0">
                      {item.description}
                    </p>

                    <button
                      onClick={() => navigate("/products")}
                      className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-full transition mx-auto md:mx-0 block"
                    >
                      Shop Now
                    </button>
                  </div>

                  <div className="flex justify-center items-center">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      width={400}
                      height={400}
                      // First slide is the likely LCP element; the rest load
                      // at low priority so they're ready before they slide in.
                      fetchPriority={i === 0 ? "high" : "low"}
                      decoding={i === 0 ? "sync" : "async"}
                      className="h-[180px] w-[180px] sm:h-[240px] sm:w-[240px] md:h-[400px] md:w-[400px] object-contain hover:scale-105 transition-transform duration-300 shadow-xl shadow-green-400/40"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                className={`${arrowClasses} left-[10px]`}
                style={arrowStyle}
                aria-label="Previous slide"
              >
                <FaChevronLeft />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className={`${arrowClasses} right-[10px]`}
                style={arrowStyle}
                aria-label="Next slide"
              >
                <FaChevronRight />
              </button>
            </>
          )}
        </section>
      )}

      <Catagory />
    </div>
  );
};

export default Carousel;

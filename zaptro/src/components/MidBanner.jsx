import banner from "../assets/banner1.jpg";
import bannerWebp from "../assets/banner1.webp";
import bannerWebpSm from "../assets/banner1-640.webp";
import bannerAvif from "../assets/banner1.avif";
import bannerAvifSm from "../assets/banner1-640.avif";

// Banner spans the max-w-7xl (1280px) container, full width below that.
const SIZES = "(min-width: 1280px) 1280px, 100vw";

// AVIF → WebP → JPEG, each at 640w and 1280w. A phone now downloads ~28 KB
// (AVIF 640w) instead of the 126 KB WebP every device used to get.
const MidBanner = () => {
  return (
    <div className="py-10 sm:py-14 md:py-24 px-2 sm:px-4">
      <div className="relative max-w-7xl mx-auto rounded-xl md:rounded-2xl pt-24 sm:pt-28 h-[420px] sm:h-[500px] md:h-[600px] overflow-hidden">
        <picture>
          <source
            type="image/avif"
            srcSet={`${bannerAvifSm} 640w, ${bannerAvif} 1280w`}
            sizes={SIZES}
          />
          <source
            type="image/webp"
            srcSet={`${bannerWebpSm} 640w, ${bannerWebp} 1280w`}
            sizes={SIZES}
          />
          <img
            src={banner}
            width={1280}
            height={901}
            alt=""
            // Below the fold: lazy, so it doesn't compete with the hero image.
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover rounded-xl md:rounded-2xl"
          />
        </picture>

        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-green-950/50 to-black/70 rounded-xl md:rounded-2xl flex items-center justify-center">
          <div className="text-center text-white px-4 sm:px-6 max-w-2xl">
            <h1 className="text-xl sm:text-2xl md:text-5xl lg:text-6xl font-bold mb-3 sm:mb-4 leading-tight">
              Best Store in your Fingertips
            </h1>

            <p className="text-sm sm:text-base md:text-xl mb-4 sm:mb-6 text-gray-200">
              Discover the latest tech innovations with unbeatable prices and
              free shipping on all orders.
            </p>

            <button className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-5 sm:py-3 sm:px-7 rounded-full transition duration-300">
              Shop Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MidBanner;

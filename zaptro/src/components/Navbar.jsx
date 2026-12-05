import { lazy, Suspense } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaCaretDown, FaMapMarkerAlt } from "react-icons/fa";
import { IoCartOutline } from "react-icons/io5";
import { useCart } from "../context/useCart";
import { useMediaQuery } from "../hooks/useMediaQuery";
import PillNav from "./PillNav/PillNav.jsx";
import StaggeredMenu from "./StaggeredMenu.jsx";
import zaptroMark from "../assets/zaptro-mark.svg";

const NavbarAuth = lazy(() => import("./NavbarAuth.jsx"));

const links = [
  { path: "/", label: "Home" },
  { path: "/products", label: "Products" },
  { path: "/about", label: "About" },
  { path: "/contact", label: "Contact" },
];

// Static, so built once at module scope. PillNav's layout effect depends on
// `items` — a fresh array every render made it re-measure every pill (forced
// reflow) and rebuild all GSAP timelines on each route change / cart update.
const NAV_ITEMS = links.map((item) => ({
  label: item.label,
  href: item.path,
  ariaLabel: `Go to ${item.label}`,
}));

const MOBILE_ITEMS = [
  ...links.map((item) => ({
    label: item.label,
    link: item.path,
    ariaLabel: `Go to ${item.label}`,
  })),
  { label: "Cart", link: "/cart", ariaLabel: "Go to cart" },
];

const MOBILE_COLORS = ["#052e16", "#0a2015"];
const NO_SOCIALS = [];

const lockScroll = () => {
  document.body.style.overflow = "hidden";
};
const unlockScroll = () => {
  document.body.style.overflow = "";
};

function getLocationText(location) {
  if (!location) return "Set location";
  const locality = location.city || location.locality;
  const region = location.principalSubdivision;
  if (locality && region && locality.toLowerCase() !== region.toLowerCase()) {
    return `${locality}, ${region}`;
  }
  return locality || region || "Unknown location";
}

const Navbar = ({ location, onDetectLocation }) => {
  const { cartItems } = useCart();
  const routerLocation = useLocation();
  // Mount only the navbar for the current viewport instead of both
  // (each runs its own GSAP setup and its own copy of the Clerk auth UI).
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const locationText = getLocationText(location);

  if (isDesktop) {
    return (
      <div className="flex fixed top-0 inset-x-0 z-50 justify-center px-3">
        <div className="bg-gradient-to-b from-black/50 to-black/0 backdrop-blur-md rounded-b-2xl sm:rounded-b-3xl px-3 sm:px-6 py-2 sm:py-3 flex items-center gap-2 sm:gap-8 max-w-full">
          <PillNav
            logo={zaptroMark}
            logoAlt="Zaptro"
            items={NAV_ITEMS}
            activeHref={routerLocation.pathname}
            baseColor="#22c55e"
            pillColor="transparent"
            pillTextColor="#e5e7eb"
            hoveredPillTextColor="#ffffff"
            initialLoadAnimation={false}
            trailingContent={
              <button
                type="button"
                className="pill"
                onClick={onDetectLocation}
                title="Detect my location"
                aria-label={`Location: ${locationText}. Click to detect your location`}
              >
                <span className="inline-flex items-center gap-1.5 leading-normal">
                  <FaMapMarkerAlt className="h-4 w-4 shrink-0 text-green-500" />
                  <span className="truncate max-w-[140px] leading-normal">
                    {locationText}
                  </span>
                  <FaCaretDown className="shrink-0" />
                </span>
              </button>
            }
          />

          <div className="flex items-center gap-2 sm:gap-5 text-white shrink-0">
            <Link to="/cart" className="relative" aria-label="Cart">
              <IoCartOutline className="h-5 w-5 sm:h-6 sm:w-6 md:h-7 md:w-7" />
              <span className="bg-green-500 text-[10px] sm:text-xs px-1.5 sm:px-2 rounded-full absolute -top-2 -right-2 text-white">
                {cartItems.length}
              </span>
            </Link>

            <Suspense fallback={null}>
              <NavbarAuth />
            </Suspense>
          </div>
        </div>
      </div>
    );
  }

  return (
    <StaggeredMenu
      isFixed
      position="right"
      items={MOBILE_ITEMS}
      socialItems={NO_SOCIALS}
      displaySocials={false}
      displayItemNumbering
      logoUrl={zaptroMark}
      menuButtonColor="#ffffff"
      openMenuButtonColor="#ffffff"
      changeMenuColorOnOpen
      accentColor="#22c55e"
      colors={MOBILE_COLORS}
      footerContent={
        <>
          <button
            type="button"
            onClick={onDetectLocation}
            className="flex items-center gap-2 text-sm text-gray-300 hover:text-white"
          >
            <FaMapMarkerAlt className="h-4 w-4 shrink-0 text-green-500" />
            <span className="truncate">{locationText}</span>
          </button>

          <Suspense fallback={null}>
            <NavbarAuth />
          </Suspense>
        </>
      }
      onMenuOpen={lockScroll}
      onMenuClose={unlockScroll}
    />
  );
};

export default Navbar;

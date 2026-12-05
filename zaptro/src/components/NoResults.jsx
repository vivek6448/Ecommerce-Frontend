import Lottie from "lottie-react";
import notfound from "../assets/notfound.json";

// Lazy-loaded from Products: lottie-web (~82 KB gz) and the 65 KB animation
// JSON are only downloaded when a filter actually returns no results.
export default function NoResults() {
  return (
    <Lottie
      animationData={notfound}
      className="w-64 h-64 sm:w-96 sm:h-96"
      aria-label="No products match your filters"
    />
  );
}

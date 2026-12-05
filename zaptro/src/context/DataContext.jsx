import { useCallback, useMemo, useState } from "react";
import { api } from "../lib/api";
import { DataContext } from "./useData";

export const DataProvider = ({ children }) => {
  const [data, setData] = useState();

  // Stable for the provider's lifetime. api.allProducts() caches its promise,
  // so concurrent callers (Carousel + Products, StrictMode double effects)
  // share one request instead of each firing their own.
  const fetchAllProducts = useCallback(async () => {
    try {
      const products = await api.allProducts();
      setData((prev) => prev ?? products);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  }, []);

  const categoryOnlyData = useMemo(() => {
    const values = data?.map((item) => item.category) ?? [];
    return ["All", ...new Set(values)];
  }, [data]);

  const brandOnlyData = useMemo(() => {
    const values = data?.map((item) => item.brand).filter(Boolean) ?? [];
    return ["All", ...new Set(values)];
  }, [data]);

  const value = useMemo(
    () => ({ data, setData, fetchAllProducts, categoryOnlyData, brandOnlyData }),
    [data, fetchAllProducts, categoryOnlyData, brandOnlyData]
  );

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};

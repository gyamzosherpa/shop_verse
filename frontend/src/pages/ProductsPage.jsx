import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  SlidersHorizontal,
  Search,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { fetchProducts } from "@/store/slices/otherSlices";
import ProductCard from "@/components/common/ProductCard";
import api from "@/utils/api";

const SORT_OPTIONS = [
  { label: "Newest First", value: "-createdAt" },
  { label: "Price: Low to High", value: "price" },
  { label: "Price: High to Low", value: "-price" },
  { label: "Top Rated", value: "-rating" },
  { label: "Best Selling", value: "-totalSales" },
];

const RATING_OPTIONS = [
  { label: "4★ & above", value: "4" },
  { label: "3★ & above", value: "3" },
  { label: "2★ & above", value: "2" },
];

function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
      <div className="skeleton aspect-square w-full" />
      <div className="p-4 space-y-2">
        <div className="skeleton h-3 w-1/3 rounded" />
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-4 w-1/2 rounded" />
        <div className="skeleton h-5 w-1/4 rounded" />
      </div>
    </div>
  );
}

export default function ProductsPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { items, pagination, loading } = useSelector((s) => s.products);

  const [categories, setCategories] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Initialize filters from URL params
  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    rating: searchParams.get("rating") || "",
    sort: searchParams.get("sort") || "-createdAt",
    page: Number(searchParams.get("page")) || 1,
    featured: searchParams.get("featured") || "",
  });

  // Load categories once
  useEffect(() => {
    api
      .get("/categories")
      .then(({ data }) => setCategories(data.categories || []));
  }, []);

  // When URL params change (e.g. clicking category in navbar),
  // sync filters from URL
  useEffect(() => {
    const categoryFromUrl = searchParams.get("category") || "";
    const searchFromUrl = searchParams.get("search") || "";
    const featuredFromUrl = searchParams.get("featured") || "";

    setFilters((prev) => ({
      ...prev,
      category: categoryFromUrl,
      search: searchFromUrl,
      featured: featuredFromUrl,
      page: 1,
    }));
  }, [
    searchParams.get("category"),
    searchParams.get("search"),
    searchParams.get("featured"),
  ]);

  // Fetch products whenever filters change
  useEffect(() => {
    // Build clean params — remove empty values
    const params = {};
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== "" && v !== 0 && v !== null) params[k] = v;
    });

    // Update URL
    setSearchParams(params);

    // Fetch from API
    dispatch(fetchProducts({ ...filters, limit: 16 }));
  }, [filters]);

  // Update a single filter and reset to page 1
  const setFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      search: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      rating: "",
      sort: "-createdAt",
      page: 1,
      featured: "",
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.category ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.rating ||
    filters.featured;

  const activeFilterCount = [
    filters.search,
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.rating,
    filters.featured,
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* ── Header ── */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            {filters.category
              ? categories.find((c) => c._id === filters.category)?.name ||
                "Products"
              : filters.search
                ? `Results for "${filters.search}"`
                : filters.featured
                  ? "Featured Products"
                  : "All Products"}
          </h1>
          {pagination && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {pagination.total} product{pagination.total !== 1 ? "s" : ""}{" "}
              found
            </p>
          )}
        </div>

        {/* ── Search + Sort + Filter bar ── */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Live search — triggers on every keystroke */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products… (results update as you type)"
              value={filters.search}
              onChange={(e) => setFilter("search", e.target.value)}
              className="input-field pl-10 pr-10 py-2.5 text-sm w-full"
            />
            {filters.search && (
              <button
                onClick={() => setFilter("search", "")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort */}
          <select
            value={filters.sort}
            onChange={(e) => setFilter("sort", e.target.value)}
            className="input-field py-2.5 text-sm w-full sm:w-52"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>

          {/* Filter toggle button */}
          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors whitespace-nowrap ${
              filtersOpen || activeFilterCount > 0
                ? "bg-indigo-600 border-indigo-600 text-white"
                : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-white/30 text-white text-xs font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
            {filtersOpen ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* ── Filter Panel ── */}
        {filtersOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilter("category", e.target.value)}
                  className="input-field py-2.5 text-sm"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Price Range
                </label>
                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    placeholder="Min $"
                    value={filters.minPrice}
                    min="0"
                    onChange={(e) => setFilter("minPrice", e.target.value)}
                    className="input-field py-2.5 text-sm"
                  />
                  <span className="text-gray-400 flex-shrink-0">—</span>
                  <input
                    type="number"
                    placeholder="Max $"
                    value={filters.maxPrice}
                    min="0"
                    onChange={(e) => setFilter("maxPrice", e.target.value)}
                    className="input-field py-2.5 text-sm"
                  />
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Minimum Rating
                </label>
                <select
                  value={filters.rating}
                  onChange={(e) => setFilter("rating", e.target.value)}
                  className="input-field py-2.5 text-sm"
                >
                  <option value="">Any Rating</option>
                  {RATING_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Featured + Clear */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                  Product Type
                </label>
                <div className="flex flex-col gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filters.featured === "true"}
                      onChange={(e) =>
                        setFilter("featured", e.target.checked ? "true" : "")
                      }
                      className="w-4 h-4 rounded accent-indigo-600"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Featured only
                    </span>
                  </label>
                  {hasActiveFilters && (
                    <button
                      onClick={clearFilters}
                      className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium"
                    >
                      <X className="w-3.5 h-3.5" /> Clear all filters
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-gray-100 dark:border-gray-700">
                <span className="text-xs text-gray-500 dark:text-gray-400 self-center mr-1">
                  Active:
                </span>
                {filters.search && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-medium rounded-full">
                    Search: "{filters.search}"
                    <button onClick={() => setFilter("search", "")}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-medium rounded-full">
                    {categories.find((c) => c._id === filters.category)?.name ||
                      "Category"}
                    <button onClick={() => setFilter("category", "")}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {(filters.minPrice || filters.maxPrice) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-medium rounded-full">
                    ${filters.minPrice || "0"} — ${filters.maxPrice || "∞"}
                    <button
                      onClick={() => {
                        setFilter("minPrice", "");
                        setFilter("maxPrice", "");
                      }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.rating && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-medium rounded-full">
                    {filters.rating}★ & above
                    <button onClick={() => setFilter("rating", "")}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {filters.featured && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-medium rounded-full">
                    Featured
                    <button onClick={() => setFilter("featured", "")}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Products Grid ── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 lg:gap-6">
            {Array(16)
              .fill(0)
              .map((_, i) => (
                <SkeletonCard key={i} />
              ))}
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
            <p className="text-6xl mb-4">🔍</p>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              No products found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {filters.search
                ? `No results for "${filters.search}"`
                : filters.category
                  ? `No products in this category yet`
                  : "Try adjusting your filters"}
            </p>
            <button onClick={clearFilters} className="btn-primary">
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 lg:gap-6">
              {items.map((product, i) => (
                <ProductCard key={product._id} product={product} index={i} />
              ))}
            </div>

            {/* ── Pagination ── */}
            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  disabled={filters.page <= 1}
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: prev.page - 1 }))
                  }
                  className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  ← Previous
                </button>

                <div className="flex gap-1">
                  {Array.from(
                    { length: pagination.pages },
                    (_, i) => i + 1,
                  ).map((p) => {
                    const current = filters.page;
                    const show =
                      p === 1 ||
                      p === pagination.pages ||
                      (p >= current - 1 && p <= current + 1);
                    const showDotsBefore = p === current - 2 && current > 3;
                    const showDotsAfter =
                      p === current + 2 && current < pagination.pages - 2;

                    if (showDotsBefore || showDotsAfter) {
                      return (
                        <span
                          key={p}
                          className="w-9 h-9 flex items-center justify-center text-gray-400 text-sm"
                        >
                          …
                        </span>
                      );
                    }
                    if (!show) return null;

                    return (
                      <button
                        key={p}
                        onClick={() =>
                          setFilters((prev) => ({ ...prev, page: p }))
                        }
                        className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                          filters.page === p
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/25"
                            : "border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>

                <button
                  disabled={filters.page >= pagination.pages}
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, page: prev.page + 1 }))
                  }
                  className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-medium disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  Next →
                </button>
              </div>
            )}

            {pagination && (
              <p className="text-center text-xs text-gray-400 mt-3">
                Page {filters.page} of {pagination.pages} — {pagination.total}{" "}
                total products
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Search,
  Eye,
  EyeOff,
  X,
  Upload,
  ImagePlus,
  Loader,
} from "lucide-react";
import api from "@/utils/api";
import toast from "react-hot-toast";

const EMPTY_PRODUCT = {
  title: "",
  description: "",
  shortDescription: "",
  price: "",
  comparePrice: "",
  category: "",
  stock: "",
  brand: "",
  sku: "",
  isFeatured: false,
  isPublished: false,
  features: [],
  images: [],
  thumbnail: "",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [dragOver, setDragOver] = useState(false);
  const [featuresText, setFeaturesText] = useState("");
  const fileInputRef = useRef();

  const load = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(
          `/products?limit=15&page=${page}${search ? `&search=${search}` : ""}`,
        ),
        api.get("/categories"),
      ]);
      setProducts(prodRes.data.products);
      setTotalPages(prodRes.data.pagination?.pages || 1);
      setCategories(catRes.data.categories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, search]);

  const openEdit = (product) => {
    setEditing(product);
    const f = {
      ...product,
      category: product.category?._id || product.category,
      features: product.features || [],
      images: product.images || [],
      thumbnail: product.thumbnail || "",
    };
    setForm(f);
    setFeaturesText((product.features || []).join("\n"));
    setModalOpen(true);
  };

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_PRODUCT);
    setFeaturesText("");
    setModalOpen(true);
  };

  const handleFeaturesChange = (val) => {
    setFeaturesText(val);
    setForm((p) => ({
      ...p,
      features: val
        .split("\n")
        .map((f) => f.trim())
        .filter((f) => f !== ""),
    }));
  };

  const handleImageUpload = async (files) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files).slice(0, 5);
    const invalid = fileArray.filter((f) => !f.type.startsWith("image/"));
    if (invalid.length > 0) {
      toast.error("Only image files allowed");
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      fileArray.forEach((f) => formData.append("images", f));
      const { data } = await api.post("/upload/product-images", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const newImages = data.images;
      setForm((prev) => ({
        ...prev,
        images: [...(prev.images || []), ...newImages],
        thumbnail: prev.thumbnail || newImages[0]?.url || "",
      }));
      toast.success(
        `${newImages.length} image${newImages.length > 1 ? "s" : ""} uploaded`,
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleImageUpload(e.dataTransfer.files);
  };

  const removeImage = (index) => {
    setForm((prev) => {
      const newImages = prev.images.filter((_, i) => i !== index);
      return {
        ...prev,
        images: newImages,
        thumbnail:
          prev.thumbnail === prev.images[index]?.url
            ? newImages[0]?.url || ""
            : prev.thumbnail,
      };
    });
  };

  const setAsThumbnail = (url) => {
    setForm((prev) => ({ ...prev, thumbnail: url }));
    toast.success("Set as main image");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/products/${editing._id}`, form);
        toast.success("Product updated");
      } else {
        await api.post("/products", form);
        toast.success("Product created");
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return;
    await api.delete(`/products/${id}`);
    toast.success("Product deleted");
    load();
  };

  const togglePublish = async (id, current) => {
    await api.put(`/products/${id}`, { isPublished: !current });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Products
        </h1>
        <button
          onClick={openNew}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search products…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="input-field pl-10 py-2.5 text-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700">
              {[
                "Product",
                "Category",
                "Price",
                "Stock",
                "Status",
                "Actions",
              ].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array(6)
                  .fill(0)
                  .map((_, i) => (
                    <tr
                      key={i}
                      className="border-b border-gray-100 dark:border-gray-700"
                    >
                      {Array(6)
                        .fill(0)
                        .map((_, j) => (
                          <td key={j} className="px-4 py-3">
                            <div className="skeleton h-5 w-24 rounded" />
                          </td>
                        ))}
                    </tr>
                  ))
              : products.map((p) => (
                  <tr
                    key={p._id}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 last:border-0"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.thumbnail || p.images?.[0]?.url ? (
                          <img
                            src={p.thumbnail || p.images[0].url}
                            alt={p.title}
                            className="w-10 h-10 rounded-lg object-cover bg-gray-100 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                            <ImagePlus className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1">
                            {p.title}
                          </p>
                          {p.sku && (
                            <p className="text-xs text-gray-400">{p.sku}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                      {p.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-white">
                      ${p.price?.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-sm font-medium ${p.stock > 10 ? "text-green-600" : p.stock > 0 ? "text-amber-600" : "text-red-600"}`}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => togglePublish(p._id, p.isPublished)}
                        className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${
                          p.isPublished
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {p.isPublished ? (
                          <>
                            <Eye className="w-3 h-3" /> Published
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" /> Draft
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(p)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id, p.title)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-sm font-medium ${
                page === p
                  ? "bg-indigo-600 text-white"
                  : "border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* ── Modal ── */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-900 z-10">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {editing ? "Edit Product" : "New Product"}
                </h2>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 space-y-5">
                {/* ── Images ── */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Product Images{" "}
                    <span className="text-gray-400 font-normal">(max 5)</span>
                  </label>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                      dragOver
                        ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20"
                        : "border-gray-300 dark:border-gray-600 hover:border-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleImageUpload(e.target.files)}
                    />
                    {uploading ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader className="w-8 h-8 text-indigo-500 animate-spin" />
                        <p className="text-sm text-gray-500">
                          Uploading to Cloudinary…
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Upload className="w-8 h-8 text-gray-400" />
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Drop images here or{" "}
                          <span className="text-indigo-600">
                            click to browse
                          </span>
                        </p>
                        <p className="text-xs text-gray-400">
                          JPG, PNG, WEBP up to 5MB each
                        </p>
                      </div>
                    )}
                  </div>

                  {form.images?.length > 0 && (
                    <div className="mt-3 grid grid-cols-5 gap-2">
                      {form.images.map((img, i) => {
                        const url = img.url || img;
                        const isThumb = form.thumbnail === url;
                        return (
                          <div key={i} className="relative group aspect-square">
                            <img
                              src={url}
                              alt=""
                              className={`w-full h-full object-cover rounded-lg border-2 transition-colors ${
                                isThumb
                                  ? "border-indigo-500"
                                  : "border-transparent"
                              }`}
                            />
                            <div className="absolute inset-0 bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                              {!isThumb && (
                                <button
                                  type="button"
                                  onClick={() => setAsThumbnail(url)}
                                  className="p-1 bg-white/90 rounded text-xs text-indigo-600 font-medium hover:bg-white"
                                >
                                  Main
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => removeImage(i)}
                                className="p-1 bg-white/90 rounded hover:bg-white"
                              >
                                <X className="w-3 h-3 text-red-500" />
                              </button>
                            </div>
                            {isThumb && (
                              <div className="absolute top-1 left-1 bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                                MAIN
                              </div>
                            )}
                          </div>
                        );
                      })}
                      {form.images.length < 5 && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="aspect-square border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg flex items-center justify-center hover:border-indigo-400 transition-colors"
                        >
                          <Plus className="w-5 h-5 text-gray-400" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* ── Fields ── */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Title */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, title: e.target.value }))
                      }
                      className="input-field"
                      placeholder="e.g. Wireless Headphones Pro"
                    />
                  </div>

                  {/* Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Price *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={form.price}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, price: e.target.value }))
                      }
                      className="input-field"
                      placeholder="29.99"
                    />
                  </div>

                  {/* Compare Price */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Compare Price{" "}
                      <span className="text-gray-400 font-normal">
                        (original / before discount)
                      </span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={form.comparePrice}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, comparePrice: e.target.value }))
                      }
                      className="input-field"
                      placeholder="49.99"
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Category *
                    </label>
                    <select
                      required
                      value={form.category}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, category: e.target.value }))
                      }
                      className="input-field"
                    >
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Stock */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Stock *
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={form.stock}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, stock: e.target.value }))
                      }
                      className="input-field"
                      placeholder="100"
                    />
                  </div>

                  {/* Brand */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Brand
                    </label>
                    <input
                      type="text"
                      value={form.brand}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, brand: e.target.value }))
                      }
                      className="input-field"
                      placeholder="e.g. Sony"
                    />
                  </div>

                  {/* SKU */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      SKU
                    </label>
                    <input
                      type="text"
                      value={form.sku}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, sku: e.target.value }))
                      }
                      className="input-field"
                      placeholder="e.g. WH-1000XM5"
                    />
                  </div>

                  {/* Short Description */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Short Description{" "}
                      <span className="text-gray-400 font-normal">
                        (shown on product card)
                      </span>
                    </label>
                    <input
                      type="text"
                      value={form.shortDescription}
                      maxLength={200}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          shortDescription: e.target.value,
                        }))
                      }
                      className="input-field"
                      placeholder="One-line summary of the product…"
                    />
                  </div>

                  {/* Full Description */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Full Description *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={form.description}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, description: e.target.value }))
                      }
                      className="input-field resize-none"
                      placeholder="Detailed product description shown on the product page…"
                    />
                  </div>

                  {/* Features */}
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                      Product Features
                      <span className="text-gray-400 font-normal ml-1">
                        (write one feature per line)
                      </span>
                    </label>
                    <textarea
                      rows={5}
                      value={featuresText}
                      onChange={(e) => handleFeaturesChange(e.target.value)}
                      className="input-field resize-none"
                      placeholder={`Active Noise Cancellation\n40-hour battery life\nBluetooth 5.0\nFoldable design\nBuilt-in microphone`}
                    />
                    <p className="text-xs text-gray-400 mt-1">
                      Each line becomes one feature bullet point on the product
                      page.
                    </p>
                    {/* Live preview chips */}
                    {form.features?.length > 0 && (
                      <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                          Preview — {form.features.length} feature
                          {form.features.length !== 1 ? "s" : ""}:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {form.features.map((f, i) => (
                            <span
                              key={i}
                              className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs font-medium rounded-full border border-indigo-200 dark:border-indigo-800"
                            >
                              ✓ {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Checkboxes */}
                  <div className="sm:col-span-2 flex gap-8 pt-1">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isPublished}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            isPublished: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 rounded accent-indigo-600"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Published
                        </p>
                        <p className="text-xs text-gray-400">
                          Visible to customers
                        </p>
                      </div>
                    </label>
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            isFeatured: e.target.checked,
                          }))
                        }
                        className="w-4 h-4 rounded accent-indigo-600"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Featured
                        </p>
                        <p className="text-xs text-gray-400">
                          Shown in featured section
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Submit */}
                <div className="flex gap-3 pt-2 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="btn-primary flex-1 flex items-center justify-center gap-2 py-3"
                  >
                    {saving ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" /> Saving…
                      </>
                    ) : editing ? (
                      "✓ Update Product"
                    ) : (
                      "+ Create Product"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn-secondary px-6"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

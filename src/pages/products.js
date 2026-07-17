import { useState, useEffect } from "react";
import {
  Package, Plus, Search,
  Edit, Trash2, X, Check, Upload,
  Sun, Moon, Box, Layers, Boxes, Wallet
} from "lucide-react";
import { productAPI, categoryAPI, supplierAPI } from "../services/api";
import { getUserBusinessType, getUserId } from "../utils/businessType";
import BulkUpload from "../components/BulkUpload";

// ---- Theme tokens (matches Dashboard/Register/Login/Forecast/LandingPage) ----
const THEMES = {
  light: {
    pageBg: "#faf5ee",
    cardBg: "#ffffff",
    cardShadow: "0 4px 20px rgba(90, 62, 40, 0.08)",
    textPrimary: "#2c2420",
    textSecondary: "#8a7866",
    textMuted: "#b3a494",
    border: "#efe3d4",
    accent: "#b8622e",
    accentSoft: "#f3e3d4",
    accentGradient: "linear-gradient(135deg, #cd853f, #a0522d)",
    tableHeadBg: "#f7f0e5",
    rowHoverBg: "#faf3e9",
    inputBg: "#fff",
    inputBorder: "#efe3d4",
    toggleBg: "#f3e3d4",
    toggleIcon: "#b8622e",
    decorIcon: "#99725314",
    decorIcon2: "#9972530f",
    lowStockBg: "#f6e2da",
    lowStockText: "#a1502e",
    inStockBg: "#eef2e2",
    inStockText: "#5c6e2e",
    expiredBg: "#f4d9d0",
    expiredText: "#a1382e",
    expiringBg: "#f3e8c9",
    expiringText: "#96731a",
    modalOverlay: "rgba(44,36,32,0.45)",
  },
  dark: {
    pageBg: "#2b2319",
    cardBg: "#362c22",
    cardShadow: "0 4px 20px rgba(0, 0, 0, 0.35)",
    textPrimary: "#f2e9df",
    textSecondary: "#a89a8c",
    textMuted: "#8a7c6d",
    border: "#4a3d2f",
    accent: "#e08a4f",
    accentSoft: "#3a2c1f",
    accentGradient: "linear-gradient(135deg, #e08a4f, #a0522d)",
    tableHeadBg: "#40352a",
    rowHoverBg: "#3d3227",
    inputBg: "#3a2f24",
    inputBorder: "#4a3d2f",
    toggleBg: "#4a3d2f",
    toggleIcon: "#e08a4f",
    decorIcon: "#d9a87714",
    decorIcon2: "#d9a8770a",
    lowStockBg: "#4a2e22",
    lowStockText: "#e6a480",
    inStockBg: "#333b22",
    inStockText: "#b9cc7f",
    expiredBg: "#4a231e",
    expiredText: "#e08a72",
    expiringBg: "#3d3118",
    expiringText: "#e7cd7e",
    modalOverlay: "rgba(15,12,9,0.6)",
  },
};

// 3D gradient tints for the summary mini-cards
const SUMMARY_TINTS_LIGHT = [
  { grad: "linear-gradient(145deg, #dba877, #8a5a2e)", shadow: "rgba(138,90,46,0.4)" },
  { grad: "linear-gradient(145deg, #dd9c7c, #a1502e)", shadow: "rgba(161,80,46,0.4)" },
  { grad: "linear-gradient(145deg, #e0b076, #a8752f)", shadow: "rgba(168,117,47,0.4)" },
  { grad: "linear-gradient(145deg, #baa088, #5c4530)", shadow: "rgba(92,69,48,0.4)" },
];
const SUMMARY_TINTS_DARK = [
  { grad: "linear-gradient(145deg, #e8bc85, #a5702f)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #e6a480, #b25a34)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #e9b97e, #b5813a)", shadow: "rgba(0,0,0,0.5)" },
  { grad: "linear-gradient(145deg, #c3aa93, #6d5540)", shadow: "rgba(0,0,0,0.5)" },
];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBusinessType, setSelectedBusinessType] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    try {
      return document.documentElement.getAttribute("data-theme") === "dark";
    } catch {
      return false;
    }
  });
  const t = isDark ? THEMES.dark : THEMES.light;
  const summaryTints = isDark ? SUMMARY_TINTS_DARK : SUMMARY_TINTS_LIGHT;
  const toggleTheme = () => {
    setIsDark(prev => {
      const next = !prev;
      try {
        document.documentElement.setAttribute("data-theme", next ? "dark" : "light");
      } catch {}
      return next;
    });
  };

  const itemsPerPage = 20;
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const [form, setForm] = useState({
    productName: "",
    description: "",
    price: "",
    currentStock: "",
    reorderLevel: "",
    businessType: "",
    categoryId: "",
    supplierId: "",
    expiryDate: ""
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError("");

    const businessType = getUserBusinessType() || "supermarket";
const ownerId = getUserId();

// branchName filter remove pannitten — staff ku um admin kaatra
// ellame products kaananum nu solreenga
const productsRes = await productAPI.getAll(businessType, ownerId);
      const productsData = Array.isArray(productsRes.data)
        ? productsRes.data
        : Array.isArray(productsRes.data?.data)
        ? productsRes.data.data
        : [];
      setProducts(productsData);

      const categoriesRes = await categoryAPI.getAll(businessType);
      const categoriesData = Array.isArray(categoriesRes.data)
        ? categoriesRes.data
        : Array.isArray(categoriesRes.data?.data)
        ? categoriesRes.data.data
        : [];
      setCategories(categoriesData);

      const suppliersRes = await supplierAPI.getAll();
      const suppliersData = Array.isArray(suppliersRes.data)
        ? suppliersRes.data
        : Array.isArray(suppliersRes.data?.data)
        ? suppliersRes.data.data
        : [];
      setSuppliers(suppliersData);

    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Failed to load data. Please refresh.");
    } finally {
      setLoading(false);
    }
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.productName?.toLowerCase().includes(search.toLowerCase()) ||
      p.businessType?.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      !selectedCategory ||
      p.category?.categoryId?.toString() === selectedCategory;

    const matchesBusinessType =
      !selectedBusinessType ||
      p.businessType === selectedBusinessType;

    return matchesSearch && matchesCategory && matchesBusinessType;
  });

  const handleAdd = () => {
    setEditProduct(null);
    setError("");
    setForm({
      productName: "",
      description: "",
      price: "",
      currentStock: "",
      reorderLevel: "",
      businessType: "",
      categoryId: categories.length > 0 ? categories[0].categoryId : "",
      supplierId: suppliers.length > 0 ? suppliers[0].supplierId : "",
      expiryDate: ""
    });
    setShowModal(true);
  };

  const handleEdit = (p) => {
    setEditProduct(p);
    setError("");
    setForm({
      productName: p.productName || "",
      description: p.description || "",
      price: p.price ?? "",
      currentStock: p.currentStock ?? "",
      reorderLevel: p.reorderLevel ?? "",
      businessType: p.businessType || "",
      categoryId: p.category?.categoryId || "",
      supplierId: p.supplier?.supplierId || "",
      expiryDate: p.expiryDate || ""
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.productName?.trim()) {
      setError("Product name is required");
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setError("Price must be greater than 0");
      return;
    }
    if (!form.categoryId) {
      setError("Please select a category");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const ownerId = getUserId();

      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const staffId = userData.id;
      const staffName = userData.fullName || "Admin";

      const payload = {
        productName: form.productName.trim(),
        description: form.description || "",
        price: Number(form.price),
        currentStock: Number(form.currentStock) || 0,
        reorderLevel: Number(form.reorderLevel) || 0,
        businessType: form.businessType || "supermarket",
        category: { categoryId: Number(form.categoryId) },
        supplier: form.supplierId ? { supplierId: Number(form.supplierId) } : null,
        ownerId: ownerId,
        expiryDate: form.expiryDate || null
      };

      console.log("Sending payload:", payload);

      if (editProduct) {
        await productAPI.update(editProduct.productId, payload, staffId, staffName);
        alert("✅ Product updated successfully!");
      } else {
        await productAPI.create(payload, staffId, staffName);
        alert("✅ Product added successfully!");
      }

      setShowModal(false);
      fetchAllData();

    } catch (err) {
      console.error("Error saving product:", err);
      const errorMsg = err.response?.data?.message || err.response?.data?.error || err.message || "Failed to save product";
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This cannot be undone.")) return;
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const staffId = userData.id;
      const staffName = userData.fullName || "Admin";

      await productAPI.delete(id, staffId, staffName);
      alert("✅ Product deleted successfully!");
      fetchAllData();
    } catch (err) {
      console.error("Error deleting product:", err);
      alert("❌ Error deleting product: " + err.message);
    }
  };

  const businessTypesList = [
    ...new Set(products.map(p => p.businessType).filter(Boolean))
  ];

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedProducts = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStockStatus = (p) => {
    if (p.currentStock <= p.reorderLevel) return "Low Stock";
    return "In Stock";
  };

  const statusStyles = {
    "Low Stock": { bg: t.lowStockBg, color: t.lowStockText },
    "In Stock": { bg: t.inStockBg, color: t.inStockText },
  };

  const getExpiryStatus = (expiryDate) => {
    if (!expiryDate) return null;
    const today = new Date();
    const expiry = new Date(expiryDate);
    const diffDays = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return { label: "Expired", bg: t.expiredBg, color: t.expiredText };
    if (diffDays <= 7) return { label: `${diffDays}d left`, bg: t.expiringBg, color: t.expiringText };
    return { label: expiryDate, bg: t.accentSoft, color: t.textMuted };
  };

  const safeNum = (v) => (v === null || v === undefined || isNaN(v) ? 0 : Number(v));

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: t.pageBg }}>
      <p className="text-lg" style={{ color: t.textSecondary }}>Loading products...</p>
    </div>
  );

  return (
    <div className="p-6 relative" style={{ background: t.pageBg, minHeight: "100vh", overflowX: "hidden", transition: "background 0.3s ease" }}>

      {/* Decorative background icons — matches the rest of the app */}
      <Package size={320} strokeWidth={1}
        style={{ position: "absolute", top: -50, right: -30, color: t.decorIcon, transform: "rotate(12deg)", pointerEvents: "none" }} />
      <Box size={240} strokeWidth={1}
        style={{ position: "absolute", bottom: 60, left: -40, color: t.decorIcon2, transform: "rotate(-10deg)", pointerEvents: "none" }} />

      <div className="flex items-center justify-between mb-8 relative" style={{ zIndex: 1 }}>
        <div>
          <h1 className="text-3xl font-bold" style={{ color: t.textPrimary }}>Products</h1>
          <p className="mt-1" style={{ color: t.textSecondary }}>Manage your product catalog</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowBulkUpload(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5"
            style={{ background: t.cardBg, color: t.accent, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
            <Upload size={18} /> Bulk Upload
          </button>
          <button onClick={handleAdd}
            className="flex items-center gap-2 px-5 py-3 rounded-xl text-white font-semibold text-sm transition-transform duration-200 hover:-translate-y-0.5"
            style={{ background: t.accentGradient, boxShadow: "0 8px 25px rgba(184,98,46,0.3)" }}>
            <Plus size={18} /> Add Product
          </button>
          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-3 rounded-full transition-colors"
            style={{ background: t.toggleBg }}
          >
            {isDark
              ? <Sun size={20} style={{ color: t.toggleIcon }} />
              : <Moon size={20} style={{ color: t.toggleIcon }} />}
          </button>
        </div>
      </div>

      {/* Summary mini-cards with 3D icon boxes */}
      <div className="grid grid-cols-4 gap-3 mb-6 relative" style={{ zIndex: 1 }}>
        {[
          { label: "Total Products", value: products.length, icon: Boxes },
          { label: "Low Stock", value: products.filter(p => safeNum(p.currentStock) <= safeNum(p.reorderLevel)).length, icon: Package },
          { label: "Categories", value: categories.length, icon: Layers },
          { label: "Total Value", value: `₹${products.reduce((a, p) => a + (safeNum(p.price) * safeNum(p.currentStock)), 0).toLocaleString()}`, icon: Wallet },
        ].map((s, i) => {
          const Icon = s.icon;
          const tint = summaryTints[i];
          return (
            <div key={i} className="rounded-xl p-3.5 flex items-center gap-3 group transition-transform duration-300 ease-out hover:-translate-y-1"
              style={{ background: t.cardBg, border: `1px solid ${t.border}`, boxShadow: t.cardShadow }}>
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:rotate-[-4deg]"
                style={{
                  background: tint.grad,
                  boxShadow: `0 5px 12px ${tint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 2px rgba(0,0,0,0.2)`,
                }}>
                <Icon size={16} className="text-white" strokeWidth={2.2} />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-bold truncate" style={{ color: t.textPrimary }}>{s.value}</p>
                <p className="text-xs" style={{ color: t.textSecondary }}>{s.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl p-4 mb-6 flex items-center gap-3 relative"
        style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}`, zIndex: 1 }}>
        <Search size={18} style={{ color: t.textMuted }} />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
          className="flex-1 outline-none text-sm bg-transparent"
          style={{ color: t.textPrimary }}
        />
        {search && (
          <button onClick={() => setSearch("")}>
            <X size={16} style={{ color: t.textMuted }} />
          </button>
        )}
      </div>

      <div className="flex gap-4 mb-6 relative" style={{ zIndex: 1 }}>
        <select
          value={selectedCategory}
          onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
          className="px-4 py-2 rounded-xl text-sm outline-none cursor-pointer"
          style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.categoryId} value={cat.categoryId}>
              {cat.categoryName}
            </option>
          ))}
        </select>

        <select
          value={selectedBusinessType}
          onChange={(e) => { setSelectedBusinessType(e.target.value); setCurrentPage(1); }}
          className="px-4 py-2 rounded-xl text-sm outline-none cursor-pointer"
          style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}
        >
          <option value="">All Business Types</option>
          {businessTypesList.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

    <div className="rounded-2xl overflow-hidden relative" style={{ background: t.cardBg, boxShadow: t.cardShadow, border: `1px solid ${t.border}`, zIndex: 1 }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: t.tableHeadBg }}>
              {["Product", "Category", "Price", "Stock", "Reorder Level", "Expiry", "Supplier", "Business Type", "Status", "Actions"].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.map((p) => {
              const status = getStockStatus(p);
              const style = statusStyles[status];
              const expiryStatus = getExpiryStatus(p.expiryDate);

              return (
                <tr key={p.productId} className="transition-colors" style={{ borderTop: `1px solid ${t.border}` }}
                  onMouseEnter={e => e.currentTarget.style.background = t.rowHoverBg}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: "linear-gradient(145deg, #dba877, #8a5a2e)",
                          boxShadow: "0 4px 10px rgba(138,90,46,0.35), inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 2px rgba(0,0,0,0.2)",
                        }}>
                        <Package size={16} className="text-white" strokeWidth={2.2} />
                      </div>
                      <span className="text-sm font-semibold" style={{ color: t.textPrimary }}>{p.productName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textSecondary }}>{p.category?.categoryName || "-"}</td>
                  <td className="px-6 py-4 text-sm font-semibold" style={{ color: t.textPrimary }}>₹{safeNum(p.price).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textSecondary }}>{p.currentStock ?? 0}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textMuted }}>{p.reorderLevel ?? 0}</td>
                  <td className="px-6 py-4">
                    {expiryStatus ? (
                      <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: expiryStatus.bg, color: expiryStatus.color }}>
                        {expiryStatus.label}
                      </span>
                    ) : (
                      <span className="text-sm" style={{ color: t.textMuted }}>-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textSecondary }}>{p.supplier?.supplierName || "-"}</td>
                  <td className="px-6 py-4 text-sm" style={{ color: t.textSecondary }}>{p.businessType || "-"}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: style.bg, color: style.color }}>
                      {status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEdit(p)} className="p-2 rounded-lg transition-colors"
                        style={{ color: t.accent }}
                        onMouseEnter={e => e.currentTarget.style.background = t.accentSoft}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <Edit size={15} />
                      </button>
                      <button onClick={() => handleDelete(p.productId)} className="p-2 rounded-lg transition-colors"
                        style={{ color: t.expiredText }}
                        onMouseEnter={e => e.currentTarget.style.background = t.expiredBg}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-12" style={{ color: t.textMuted }}>
            <Package size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No products found</p>
          </div>
        )}
        </div>

      <div className="flex items-center justify-between mt-6 relative" style={{ zIndex: 1 }}>
        <p className="text-sm" style={{ color: t.textSecondary }}>
          Showing {paginatedProducts.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} products
        </p>
        <div className="flex gap-2">
          <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}
            className="px-4 py-2 rounded-lg disabled:opacity-50 text-sm"
            style={{ border: `1px solid ${t.border}`, color: t.textSecondary, background: t.cardBg }}>
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i + 1} onClick={() => setCurrentPage(i + 1)}
              className="px-4 py-2 rounded-lg text-sm transition-colors"
              style={currentPage === i + 1
                ? { background: t.accentGradient, color: "#fff" }
                : { border: `1px solid ${t.border}`, color: t.textSecondary, background: t.cardBg }}>
              {i + 1}
            </button>
          ))}
          <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-lg disabled:opacity-50 text-sm"
            style={{ border: `1px solid ${t.border}`, color: t.textSecondary, background: t.cardBg }}>
            Next
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: t.modalOverlay }}>
          <div className="rounded-2xl p-6 w-full max-w-md mx-4 max-h-[32rem] overflow-y-auto"
            style={{ background: t.cardBg, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", border: `1px solid ${t.border}` }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold" style={{ color: t.textPrimary }}>{editProduct ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setShowModal(false)}>
                <X size={20} style={{ color: t.textMuted }} />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg" style={{ background: t.expiredBg, border: `1px solid ${t.expiredText}33` }}>
                <p className="text-sm" style={{ color: t.expiredText }}>{error}</p>
              </div>
            )}

            <div className="space-y-4">
              {[
                { label: "Product Name *", key: "productName", type: "text" },
                { label: "Description", key: "description", type: "text" },
                { label: "Price (₹) *", key: "price", type: "number" },
                { label: "Stock Quantity", key: "currentStock", type: "number" },
                { label: "Reorder Level", key: "reorderLevel", type: "number" },
                { label: "Business Type", key: "businessType", type: "text" },
                { label: "Expiry Date", key: "expiryDate", type: "date" },
              ].map(field => (
                <div key={field.key}>
                  <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>{field.label}</label>
                  <input
                    type={field.type}
                    value={form[field.key] ?? ""}
                    onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-colors"
                    style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}
                    placeholder={field.label}
                  />
                </div>
              ))}

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Category *</label>
                <select
                  value={form.categoryId}
                  onChange={e => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.categoryId} value={cat.categoryId}>{cat.categoryName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider" style={{ color: t.textSecondary }}>Supplier *</label>
                <select
                  value={form.supplierId}
                  onChange={e => setForm({ ...form, supplierId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl text-sm outline-none cursor-pointer"
                  style={{ background: t.inputBg, border: `1px solid ${t.inputBorder}`, color: t.textPrimary }}
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map(sup => (
                    <option key={sup.supplierId} value={sup.supplierId}>{sup.supplierName}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm transition-colors"
                style={{ border: `1px solid ${t.border}`, color: t.textSecondary, background: t.cardBg }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50"
                style={{ background: t.accentGradient }}>
                <Check size={16} className="inline mr-1" />
                {saving ? "Saving..." : editProduct ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showBulkUpload && (
        <BulkUpload
          onClose={() => setShowBulkUpload(false)}
          onSuccess={fetchAllData}
        />
      )}
    </div>
  );
}
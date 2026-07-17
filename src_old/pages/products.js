import { useState, useEffect } from "react";
import {
  Package, Plus, Search,
  Edit, Trash2, X, Check
} from "lucide-react";
import { productAPI, categoryAPI, supplierAPI } from "../services/api";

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

  const itemsPerPage = 20;
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  // Form fields match backend Product entity EXACTLY:
  // productName, description, price, currentStock, reorderLevel,
  // businessType, category (nested), supplier (nested)
  const [form, setForm] = useState({
    productName: "",
    description: "",
    price: "",
    currentStock: "",
    reorderLevel: "",
    businessType: "",
    categoryId: "",
    supplierId: ""
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError("");

      const productsRes = await productAPI.getAll();
      const productsData = Array.isArray(productsRes.data)
        ? productsRes.data
        : Array.isArray(productsRes.data?.data)
        ? productsRes.data.data
        : [];
      setProducts(productsData);

      const categoriesRes = await categoryAPI.getAll();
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
      supplierId: suppliers.length > 0 ? suppliers[0].supplierId : ""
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
      supplierId: p.supplier?.supplierId || ""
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
    if (!form.supplierId) {
      setError("Please select a supplier");
      return;
    }

    try {
      setSaving(true);
      setError("");

      // Payload EXACTLY matches backend Product entity structure
      const payload = {
        productName: form.productName.trim(),
        description: form.description || "",
        price: Number(form.price),
        currentStock: Number(form.currentStock) || 0,
        reorderLevel: Number(form.reorderLevel) || 0,
        businessType: form.businessType || "supermarket",
        category: { categoryId: Number(form.categoryId) },
        supplier: { supplierId: Number(form.supplierId) }
      };

      console.log("Sending payload:", payload);

      if (editProduct) {
        await productAPI.update(editProduct.productId, payload);
        alert("✅ Product updated successfully!");
      } else {
        await productAPI.create(payload);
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
      await productAPI.delete(id);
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

  // Note: backend has NO maxLevel field, so "Overstocked" status is removed.
  const getStockStatus = (p) => {
    if (p.currentStock <= p.reorderLevel) return "Low Stock";
    return "In Stock";
  };

  const statusStyles = {
    "Low Stock": { bg: "#fef2f2", color: "#ef4444" },
    "In Stock": { bg: "#f0fdf4", color: "#10b981" },
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500 text-lg">Loading products...</p>
    </div>
  );

  // Safe number helper - avoids NaN when price/currentStock are null
  const safeNum = (v) => (v === null || v === undefined || isNaN(v) ? 0 : Number(v));

  return (
    <div className="p-6" style={{ background: "#f1f5f9", minHeight: "100vh" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Products</h1>
          <p className="text-gray-500 mt-1">Manage your product catalog</p>
        </div>
        <button onClick={handleAdd}
          className="flex items-center gap-2 px-5 py-3 rounded-xl text-white font-semibold text-sm"
          style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", boxShadow: "0 8px 25px rgba(59,130,246,0.3)" }}>
          <Plus size={18} /> Add Product
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Products", value: products.length, color: "#3b82f6" },
          { label: "Low Stock", value: products.filter(p => safeNum(p.currentStock) <= safeNum(p.reorderLevel)).length, color: "#ef4444" },
          { label: "Categories", value: categories.length, color: "#10b981" },
          { label: "Total Value", value: `₹${products.reduce((a, p) => a + (safeNum(p.price) * safeNum(p.currentStock)), 0).toLocaleString()}`, color: "#8b5cf6" },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-5" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
            <p className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</p>
            <p className="text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 mb-6 flex items-center gap-3"
        style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        <Search size={18} className="text-gray-400" />
        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 outline-none text-sm text-gray-700"
        />
        {search && (
          <button onClick={() => setSearch("")}>
            <X size={16} className="text-gray-400" />
          </button>
        )}
      </div>

      <div className="flex gap-4 mb-6">
        <select
          value={selectedCategory}
          onChange={(e) => { setSelectedCategory(e.target.value); setCurrentPage(1); }}
          className="px-4 py-2 rounded-xl border border-gray-200"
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
          className="px-4 py-2 rounded-xl border border-gray-200"
        >
          <option value="">All Business Types</option>
          {businessTypesList.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {["Product", "Category", "Price", "Stock", "Reorder Level", "Supplier", "Business Type", "Status", "Actions"].map(h => (
                <th key={h} className="text-left px-6 py-4 text-xs font-semibold uppercase tracking-wider" style={{ color: "#64748b" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedProducts.map((p) => {
              const status = getStockStatus(p);
              const style = statusStyles[status];

              return (
                <tr key={p.productId} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "#eff6ff" }}>
                        <Package size={16} style={{ color: "#3b82f6" }} />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">{p.productName}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{p.category?.categoryName || "-"}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-800">₹{safeNum(p.price).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-700">{p.currentStock ?? 0}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{p.reorderLevel ?? 0}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{p.supplier?.supplierName || "-"}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{p.businessType || "-"}</td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{ background: style.bg, color: style.color }}>
                      {status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button onClick={() => handleEdit(p)} className="p-2 rounded-lg hover:bg-blue-50 transition-colors">
                        <Edit size={15} style={{ color: "#3b82f6" }} />
                      </button>
                      <button onClick={() => handleDelete(p.productId)} className="p-2 rounded-lg hover:bg-red-50 transition-colors">
                        <Trash2 size={15} style={{ color: "#ef4444" }} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <Package size={40} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">No products found</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-6">
        <p className="text-sm text-gray-600">
          Showing {paginatedProducts.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} products
        </p>
        <div className="flex gap-2">
          <button onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1}
            className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50">
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i + 1} onClick={() => setCurrentPage(i + 1)}
              className={`px-4 py-2 rounded-lg ${currentPage === i + 1 ? "bg-blue-500 text-white" : "border border-gray-200 hover:bg-gray-50"}`}>
              {i + 1}
            </button>
          ))}
          <button onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages}
            className="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50">
            Next
          </button>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 max-h-[32rem] overflow-y-auto" style={{ boxShadow: "0 25px 60px rgba(0,0,0,0.15)" }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">{editProduct ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setShowModal(false)}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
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
              ].map(field => (
                <div key={field.key}>
                  <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{field.label}</label>
                  <input
                    type={field.type}
                    value={form[field.key] ?? ""}
                    onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400 transition-colors"
                    placeholder={field.label}
                  />
                </div>
              ))}

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Category *</label>
                <select
                  value={form.categoryId}
                  onChange={e => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.categoryId} value={cat.categoryId}>{cat.categoryName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Supplier *</label>
                <select
                  value={form.supplierId}
                  onChange={e => setForm({ ...form, supplierId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none focus:border-blue-400"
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
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50"
                style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
                <Check size={16} className="inline mr-1" />
                {saving ? "Saving..." : editProduct ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
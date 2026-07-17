import { useState, useEffect } from "react";
import {
  ClipboardList, CheckCircle,
  Plus, Truck, Package,
  Search, X, Edit2, Trash2
} from "lucide-react";
import { productAPI, supplierAPI, orderAPI } from "../services/api";
import { getUserBusinessType } from "../utils/businessType";

const STATUS = {
  PENDING:   { bg: "#fef3c7", color: "#d97706", label: "Pending" },
  ORDERED:   { bg: "#dbeafe", color: "#2563eb", label: "Ordered" },
  SHIPPED:   { bg: "#ede9fe", color: "#7c3aed", label: "Shipped" },
  DELIVERED: { bg: "#dcfce7", color: "#16a34a", label: "Delivered" },
  CANCELLED: { bg: "#fee2e2", color: "#dc2626", label: "Cancelled" },
};

export default function Orders() {
  const [orders, setOrders]     = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [filter, setFilter]     = useState("ALL");
  const [search, setSearch]     = useState("");
  const [showModal, setModal]   = useState(false);
  const [editOrder, setEdit]    = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm]         = useState({
    productId: "", supplierId: "",
    quantity: "", unitPrice: "",
    expectedDate: new Date(Date.now() + 7 * 86400000)
      .toISOString().split("T")[0],
    status: "PENDING"
  });

  const businessType = getUserBusinessType() || "supermarket";

  // ── Load everything ──
  const loadData = () => {
    setLoading(true);
    Promise.all([
      productAPI.getAll(),
      supplierAPI.getAll(),
      orderAPI.getAll()
    ]).then(([prodRes, supRes, orderRes]) => {
      const allProducts = prodRes.data || [];
      const filteredProducts = allProducts.filter(
        p => p.businessType?.toLowerCase() === businessType.toLowerCase()
      );
      setProducts(filteredProducts);
      setSuppliers(supRes.data || []);

      const mappedOrders = (orderRes.data || []).map(o => ({
        id: o.orderId,
        productId: o.productId,
        product: o.productName,
        category: o.category,
        supplierId: o.supplierId,
        supplier: o.supplierName,
        quantity: o.quantityOrdered,
        unitPrice: o.unitPrice,
        total: o.totalCost,
        status: o.status,
        orderedDate: o.orderDate ? o.orderDate.split("T")[0] : "",
        expectedDate: o.expectedDelivery ? o.expectedDelivery.split("T")[0] : "",
      }));
      setOrders(mappedOrders);
      setLoading(false);
    }).catch(err => {
      console.error("Failed to load orders data:", err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessType]);

  // ── Filter ──
  const filtered = orders.filter(o => {
    const matchFilter = filter === "ALL" || o.status === filter;
    const matchSearch =
      o.product?.toLowerCase().includes(search.toLowerCase()) ||
      o.supplier?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  // ── Stats ──
  const totalCost    = orders.reduce((a, o) => a + (Number(o.total) || 0), 0);
  const pendingCount = orders.filter(o =>
    ["PENDING","ORDERED","SHIPPED"].includes(o.status)).length;
  const deliveredCount = orders.filter(o => o.status === "DELIVERED").length;

  const resetForm = () => setForm({
    productId: "", supplierId: "",
    quantity: "", unitPrice: "",
    expectedDate: new Date(Date.now() + 7 * 86400000)
      .toISOString().split("T")[0],
    status: "PENDING"
  });

  // ── CRUD ──
  const handleSave = () => {
    if (!form.productId) {
      alert("Please select a product");
      return;
    }
    if (!form.supplierId) {
      alert("Please select a supplier");
      return;
    }
    if (!form.quantity || parseInt(form.quantity) <= 0) {
      alert("Please enter a valid quantity");
      return;
    }
    if (!form.unitPrice || parseFloat(form.unitPrice) <= 0) {
      alert("Please enter a valid unit price");
      return;
    }

    setSaving(true);
    const payload = {
      productId: parseInt(form.productId),
      supplierId: parseInt(form.supplierId),
      quantityOrdered: parseInt(form.quantity),
      unitPrice: parseFloat(form.unitPrice),
      expectedDelivery: `${form.expectedDate}T00:00:00`,
      status: form.status
    };

    const request = editOrder
      ? orderAPI.update(editOrder.id, payload)
      : orderAPI.create(payload);

    request.then(() => {
      setModal(false);
      setEdit(null);
      resetForm();
      loadData();
    }).catch(err => {
      console.error("Failed to save order:", err);
      alert("Failed to save order. Please check console for details.");
    }).finally(() => setSaving(false));
  };

  const handleEdit = (o) => {
    setEdit(o);
    setForm({
      productId: o.productId,
      supplierId: o.supplierId,
      quantity: o.quantity,
      unitPrice: o.unitPrice,
      expectedDate: o.expectedDate,
      status: o.status
    });
    setModal(true);
  };

  const handleDelete = (id) => {
    orderAPI.delete(id).then(() => {
      setDeleteId(null);
      loadData();
    }).catch(err => {
      console.error("Failed to delete order:", err);
      alert("Failed to delete order.");
      setDeleteId(null);
    });
  };

  const updateStatus = (id, status) => {
    orderAPI.updateStatus(id, status).then(() => {
      loadData();
    }).catch(err => {
      console.error("Failed to update status:", err);
      alert("Failed to update status.");
    });
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <p className="text-gray-500 text-lg">Loading orders...</p>
    </div>
  );

  return (
    <div className="p-6" style={{ background: "#f1f5f9", minHeight: "100vh" }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Purchase Orders
          </h1>
          <p className="text-gray-500 mt-1">
            Manage supplier orders
            <span className="ml-2 text-xs bg-blue-100 text-blue-600
              px-2 py-0.5 rounded-full capitalize">
              {businessType}
            </span>
          </p>
        </div>
        <button onClick={() => { setEdit(null); resetForm(); setModal(true); }}
          className="flex items-center gap-2 px-5 py-3 rounded-xl
            text-white font-semibold text-sm"
          style={{
            background: "linear-gradient(135deg,#3b82f6,#8b5cf6)",
            boxShadow: "0 8px 25px rgba(59,130,246,0.3)"
          }}>
          <Plus size={18} /> New Order
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Orders", value: orders.length,
            icon: ClipboardList,
            bg: "linear-gradient(135deg,#3b82f6,#1d4ed8)" },
          { label: "In Progress", value: pendingCount,
            icon: Truck,
            bg: "linear-gradient(135deg,#f59e0b,#d97706)" },
          { label: "Delivered", value: deliveredCount,
            icon: CheckCircle,
            bg: "linear-gradient(135deg,#10b981,#059669)" },
          { label: "Total Value",
            value: `₹${totalCost.toLocaleString("en-IN")}`,
            icon: Package,
            bg: "linear-gradient(135deg,#8b5cf6,#6d28d9)" },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="rounded-2xl p-5 text-white"
              style={{ background: s.bg,
                       boxShadow: "0 10px 30px rgba(0,0,0,0.1)" }}>
              <div className="w-10 h-10 rounded-xl bg-white bg-opacity-20
                flex items-center justify-center mb-3">
                <Icon size={18} className="text-white" />
              </div>
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-sm opacity-80 mt-1">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Search + Filter */}
      <div className="bg-white rounded-2xl p-4 mb-6 flex gap-4
        items-center flex-wrap"
        style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        <div className="flex items-center gap-2 flex-1 min-w-48">
          <Search size={16} className="text-gray-400" />
          <input
            placeholder="Search product or supplier..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 outline-none text-sm text-gray-700"
          />
        </div>
        {["ALL", ...Object.keys(STATUS)].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-3 py-2 rounded-xl text-xs font-bold"
            style={{
              background: filter === f
                ? f === "ALL" ? "#1e293b" : STATUS[f]?.bg
                : "#f1f5f9",
              color: filter === f
                ? f === "ALL" ? "white" : STATUS[f]?.color
                : "#64748b"
            }}>
            {f === "ALL" ? "All" : STATUS[f]?.label}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl overflow-hidden"
        style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.06)" }}>
        <table className="w-full">
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              {["Order ID","Product","Supplier","Qty",
                "Unit Price","Total","Expected","Status","Actions"]
                .map(h => (
                  <th key={h} className="text-left px-5 py-4 text-xs
                    font-semibold uppercase tracking-wider"
                    style={{ color: "#64748b",
                             borderBottom: "1px solid #f1f5f9" }}>
                    {h}
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-16 text-gray-400">
                  <ClipboardList size={40}
                    className="mx-auto mb-3 opacity-20" />
                  <p>No orders found</p>
                </td>
              </tr>
            ) : filtered.map((o) => {
              const cfg = STATUS[o.status] || STATUS.PENDING;
              return (
                <tr key={o.id}
                  className="border-t hover:bg-gray-50"
                  style={{ borderColor: "#f8fafc" }}>
                  <td className="px-5 py-4 text-xs font-semibold
                    text-gray-400">
                    #PO-{String(o.id).padStart(4,"0")}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg flex items-center
                        justify-center flex-shrink-0"
                        style={{
                          background:
                            "linear-gradient(135deg,#3b82f6,#8b5cf6)"
                        }}>
                        <Package size={13} className="text-white" />
                      </div>
                      <span className="text-sm font-semibold text-gray-700">
                        {o.product?.length > 20
                          ? o.product.substring(0, 20) + "..."
                          : o.product}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-500">
                    {o.supplier}
                  </td>
                  <td className="px-5 py-4 font-bold text-gray-800">
                    {o.quantity}
                  </td>
                  <td className="px-5 py-4 text-sm text-gray-500">
                    ₹{Number(o.unitPrice)?.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 font-bold"
                    style={{ color: "#8b5cf6" }}>
                    ₹{Number(o.total)?.toLocaleString("en-IN")}
                  </td>
                  <td className="px-5 py-4 text-xs text-gray-400">
                    {o.expectedDate}
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={o.status}
                      onChange={e => updateStatus(o.id, e.target.value)}
                      className="text-xs font-bold px-2 py-1.5 rounded-xl
                        border-none outline-none cursor-pointer"
                      style={{
                        background: cfg.bg,
                        color: cfg.color
                      }}>
                      {Object.keys(STATUS).map(s => (
                        <option key={s} value={s}>
                          {STATUS[s].label}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(o)}
                        className="p-1.5 rounded-lg"
                        style={{ background: "#eff6ff" }}>
                        <Edit2 size={13} style={{ color: "#3b82f6" }} />
                      </button>
                      <button onClick={() => setDeleteId(o.id)}
                        className="p-1.5 rounded-lg"
                        style={{ background: "#fff1f2" }}>
                        <Trash2 size={13} style={{ color: "#ef4444" }} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {/* Footer */}
        <div className="px-5 py-3 flex justify-between"
          style={{ background: "#f8fafc",
                   borderTop: "1px solid #f1f5f9" }}>
          <p className="text-xs text-gray-400">
            Showing {filtered.length} of {orders.length} orders
          </p>
          <p className="text-sm font-bold" style={{ color: "#8b5cf6" }}>
            Total: ₹{totalCost.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center
          justify-center"
          style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4"
            style={{ boxShadow: "0 25px 60px rgba(0,0,0,0.15)" }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {editOrder ? "Edit Order" : "New Purchase Order"}
              </h2>
              <button onClick={() => { setModal(false); setEdit(null); resetForm(); }}>
                <X size={20} className="text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Product */}
              <div>
                <label className="text-xs font-semibold text-gray-500
                  uppercase tracking-wider">Product *</label>
                <select
                  value={form.productId}
                  onChange={e => {
                    const p = products.find(
                      x => String(x.productId) === e.target.value
                    );
                    setForm({
                      ...form,
                      productId: e.target.value,
                      unitPrice: p?.price ?? ""
                    });
                  }}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border
                    border-gray-200 text-sm outline-none">
                  <option value="">-- Select Product --</option>
                  {products.slice(0, 100).map(p => (
                    <option key={p.productId} value={p.productId}>
                      {p.productName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Supplier */}
              <div>
                <label className="text-xs font-semibold text-gray-500
                  uppercase tracking-wider">Supplier *</label>
                <select
                  value={form.supplierId}
                  onChange={e =>
                    setForm({ ...form, supplierId: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border
                    border-gray-200 text-sm outline-none">
                  <option value="">-- Select Supplier --</option>
                  {suppliers.map(s => (
                    <option key={s.supplierId} value={s.supplierId}>
                      {s.supplierName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Qty + Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500
                    uppercase tracking-wider">Quantity *</label>
                  <input type="number"
                    value={form.quantity}
                    onChange={e =>
                      setForm({ ...form, quantity: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border
                      border-gray-200 text-sm outline-none"
                    placeholder="0" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-500
                    uppercase tracking-wider">Unit Price (₹) *</label>
                  <input type="number"
                    value={form.unitPrice}
                    onChange={e =>
                      setForm({ ...form, unitPrice: e.target.value })}
                    className="w-full mt-1 px-4 py-2.5 rounded-xl border
                      border-gray-200 text-sm outline-none"
                    placeholder="0.00" />
                </div>
              </div>

              {/* Expected Date */}
              <div>
                <label className="text-xs font-semibold text-gray-500
                  uppercase tracking-wider">Expected Delivery</label>
                <input type="date"
                  value={form.expectedDate}
                  onChange={e =>
                    setForm({ ...form, expectedDate: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border
                    border-gray-200 text-sm outline-none" />
              </div>

              {/* Status */}
              <div>
                <label className="text-xs font-semibold text-gray-500
                  uppercase tracking-wider">Status</label>
                <select
                  value={form.status}
                  onChange={e =>
                    setForm({ ...form, status: e.target.value })}
                  className="w-full mt-1 px-4 py-2.5 rounded-xl border
                    border-gray-200 text-sm outline-none">
                  {Object.keys(STATUS).map(s => (
                    <option key={s} value={s}>{STATUS[s].label}</option>
                  ))}
                </select>
              </div>

              {/* Total Preview */}
              {form.quantity && form.unitPrice && (
                <div className="p-3 rounded-xl flex justify-between
                  items-center"
                  style={{ background: "#f0f9ff",
                           border: "1px solid #bae6fd" }}>
                  <span className="text-sm text-blue-600">
                    {form.quantity} × ₹{form.unitPrice}
                  </span>
                  <span className="text-lg font-bold text-blue-600">
                    ₹{(parseInt(form.quantity) *
                       parseFloat(form.unitPrice) || 0)
                       .toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => { setModal(false); setEdit(null); resetForm(); }}
                className="flex-1 px-4 py-2.5 rounded-xl border
                  border-gray-200 text-sm text-gray-600">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex-1 px-4 py-2.5 rounded-xl text-white
                  text-sm font-semibold disabled:opacity-60"
                style={{
                  background:
                    "linear-gradient(135deg,#3b82f6,#8b5cf6)"
                }}>
                {saving ? "Saving..." : editOrder ? "Update Order" : "Create Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center
          justify-center"
          style={{ background: "rgba(0,0,0,0.4)" }}>
          <div className="bg-white rounded-2xl p-6 w-80 text-center"
            style={{ boxShadow: "0 25px 60px rgba(0,0,0,0.15)" }}>
            <div className="w-14 h-14 rounded-2xl bg-red-50 flex
              items-center justify-center mx-auto mb-4">
              <Trash2 size={24} style={{ color: "#ef4444" }} />
            </div>
            <h3 className="font-bold text-gray-800 mb-2">
              Delete Order?
            </h3>
            <p className="text-gray-400 text-sm mb-6">
              இந்த order delete பண்ணா திரும்ப வராது!
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl border
                  border-gray-200 text-gray-600 text-sm font-semibold">
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteId)}
                className="flex-1 py-2.5 rounded-xl text-white
                  text-sm font-semibold bg-red-500">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
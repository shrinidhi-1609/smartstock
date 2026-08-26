import { useState, useEffect } from "react";
import {
  Package, AlertTriangle, TrendingUp,
  ShoppingCart, IndianRupee, Target,
  ArrowUpRight, ArrowDownRight
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts";
import { productAPI } from "../services/api";
import { getUserBusinessType, getUserData, getUserId } from "../utils/businessType";
import SeasonalWidget from "../components/SeasonalWidget";

// ---- Design tokens — matches LandingPage.jsx exactly (cream/copper/brown/gold) ----
const T = {
  cream: "#F3EDE1",
  creamSoft: "#FBF8F2",
  card: "#FFFCF6",
  charcoal: "#241D17",
  brown: "#5A4530",
  copper: "#C1602C",
  copperDark: "#9C4A20",
  gold: "#D4A657",
  line: "rgba(36,29,23,0.10)",
};

// Full-page background photo (light warehouse/shop shelves — matches landing page's
// real-world image style). A soft cream wash sits over it so cards read clearly on top.
const BG_IMG = "https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1800&q=80";

// 3D gradient icon tints for stat cards — copper/gold/brown family, each a distinct shade
const TINTS = [
  { grad: "linear-gradient(145deg, #E0955F, #C1602C)", shadow: "rgba(193,96,44,0.35)" },   // Total Products
  { grad: "linear-gradient(145deg, #E8896F, #C4502E)", shadow: "rgba(196,80,46,0.35)" },   // Low Stock
  { grad: "linear-gradient(145deg, #E6C574, #D4A657)", shadow: "rgba(212,166,87,0.4)" },   // Today Sales
  { grad: "linear-gradient(145deg, #C9A97C, #9C7B4A)", shadow: "rgba(156,123,74,0.35)" },  // Stock Value
  { grad: "linear-gradient(145deg, #D9B98A, #B8895A)", shadow: "rgba(184,137,90,0.35)" },  // Categories
  { grad: "linear-gradient(145deg, #B39C82, #7A6248)", shadow: "rgba(122,98,72,0.35)" },   // Forecast Accuracy
];

const StatCard = ({ icon: Icon, label, value, change, positive, tint }) => (
  <div
    className="rounded-2xl p-5 relative overflow-hidden group transition-transform duration-300 ease-out hover:-translate-y-1"
    style={{
      background: T.card,
      border: `1px solid ${T.line}`,
      boxShadow: "0 8px 28px -10px rgba(36,29,23,0.18)",
    }}>
    <div className="flex items-start justify-between mb-4">
      <div
        className="p-2.5 rounded-xl transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:rotate-[-3deg]"
        style={{
          background: tint.grad,
          boxShadow: `0 6px 14px ${tint.shadow}, inset 0 1px 1px rgba(255,255,255,0.35), inset 0 -2px 3px rgba(0,0,0,0.2)`,
        }}>
        <Icon size={20} className="text-white" strokeWidth={2.2} />
      </div>
      {change && (
        <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full"
          style={{
            background: positive ? "rgba(123,196,127,0.15)" : "rgba(196,80,46,0.12)",
            color: positive ? "#4F8C52" : "#C4502E",
          }}>
          {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {change}
        </div>
      )}
    </div>
    <p className="text-2xl font-bold mb-1" style={{ color: T.charcoal }}>{value}</p>
    <p className="text-sm" style={{ color: T.brown }}>{label}</p>
  </div>
);

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading]   = useState(true);

  const userData = getUserData() || {};
  const businessType = getUserBusinessType() || "supermarket";

  useEffect(() => {
    const ownerId = getUserId();
    productAPI.getAll(businessType, ownerId)
      .then(res => {
        setProducts(res.data || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const myProducts = products;
  const lowStock    = myProducts.filter(p =>
    p.currentStock <= p.reorderLevel
  );
  const totalValue  = myProducts.reduce((a, p) =>
    a + (p.price || 0) * (p.currentStock || 0), 0
  );
  const totalRevenue = myProducts.reduce((a, p) =>
    a + (p.price || 0) * Math.floor(Math.random() * 30 + 5), 0
  );

  const months = ["Jan","Feb","Mar","Apr","May","Jun"];
  const salesTrendData = months.map((month, i) => ({
    month,
    sales: Math.floor(totalRevenue / 6 * (0.8 + Math.random() * 0.4)),
    orders: Math.floor(myProducts.length * (0.1 + Math.random() * 0.1)),
  }));

  const stockChartData = lowStock.slice(0, 8).map(p => ({
    name: p.productName?.substring(0, 12) + "...",
    current: p.currentStock,
    minimum: p.reorderLevel,
  }));

  if (loading) return (
    <div className="flex items-center justify-center h-screen" style={{ background: T.cream }}>
      <p style={{ color: T.brown }} className="text-lg">Loading dashboard...</p>
    </div>
  );

  return (
    <div className="relative min-h-screen" style={{ background: T.cream }}>
      {/* ---- Full-page background photo — mild dim so it's visible in the free
          space around cards, while cards themselves (opaque #FFFCF6) stay
          fully readable on top ---- */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <img src={BG_IMG} alt="" className="w-full h-full object-cover" />
        <div
          className="absolute inset-0"
          style={{
            background: `rgba(243,237,225,0.45)`,
          }}
        />
      </div>

      <div className="relative z-10 p-6 max-w-[1400px] mx-auto">

        <div className="mb-8">
          <h1 className="text-3xl font-bold" style={{ color: T.charcoal, fontFamily: "'Fraunces', serif" }}>
            Dashboard
          </h1>
          <p className="mt-1" style={{ color: T.brown }}>
            Welcome back, {userData.fullName?.split(" ")[0] || "User"}! —{" "}
            <span className="font-medium capitalize" style={{ color: T.copperDark }}>
              {userData.companyName || businessType}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
          <StatCard icon={Package}
            label="Total Products"
            value={myProducts.length}
            change="+2" positive={true}
            tint={TINTS[0]} />
          <StatCard icon={AlertTriangle}
            label="Low Stock"
            value={lowStock.length}
            change={lowStock.length > 0 ? `${lowStock.length} items` : "All OK"}
            positive={lowStock.length === 0}
            tint={TINTS[1]} />
          <StatCard icon={ShoppingCart}
            label="Today Sales"
            value={`₹${Math.floor(totalRevenue / 180).toLocaleString("en-IN")}`}
            change="+8%" positive={true}
            tint={TINTS[2]} />
          <StatCard icon={IndianRupee}
            label="Stock Value"
            value={`₹${(totalValue / 100000).toFixed(1)}L`}
            change="+12%" positive={true}
            tint={TINTS[3]} />
          <StatCard icon={TrendingUp}
            label="Categories"
            value={new Set(myProducts.map(p => p.category?.categoryName)).size}
            tint={TINTS[4]} />
          <StatCard icon={Target}
            label="Forecast Accuracy"
            value="91.5%"
            change="+3%" positive={true}
            tint={TINTS[5]} />
        </div>

        <div className="mb-6">
          <SeasonalWidget />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          <div className="rounded-2xl p-6"
            style={{ background: T.card, border: `1px solid ${T.line}`, boxShadow: "0 8px 28px -10px rgba(36,29,23,0.18)" }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-lg" style={{ color: T.charcoal }}>Sales Trend</h2>
                <p className="text-sm" style={{ color: T.brown }}>Last 6 months overview</p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full font-medium"
                style={{ background: T.cream, color: T.copperDark }}>
                Monthly
              </span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={salesTrendData}>
                <defs>
                  <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={T.copper} stopOpacity={0.35}/>
                    <stop offset="95%" stopColor={T.copper} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="orders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={T.gold} stopOpacity={0.35}/>
                    <stop offset="95%" stopColor={T.gold} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={T.line} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: T.brown }} />
                <YAxis tick={{ fontSize: 12, fill: T.brown }} />
                <Tooltip contentStyle={{
                  borderRadius: "12px", border: `1px solid ${T.line}`,
                  background: T.card, color: T.charcoal,
                  boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
                }} />
                <Legend wrapperStyle={{ color: T.brown }} />
                <Area type="monotone" dataKey="sales"
                  stroke={T.copper} fill="url(#sales)"
                  strokeWidth={2} name="Sales (₹)" />
                <Area type="monotone" dataKey="orders"
                  stroke={T.gold} fill="url(#orders)"
                  strokeWidth={2} name="Orders" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="rounded-2xl p-6"
            style={{ background: T.card, border: `1px solid ${T.line}`, boxShadow: "0 8px 28px -10px rgba(36,29,23,0.18)" }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="font-bold text-lg" style={{ color: T.charcoal }}>Low Stock Items</h2>
                <p className="text-sm" style={{ color: T.brown }}>Current vs Minimum</p>
              </div>
              <span className="text-xs px-3 py-1 rounded-full font-medium"
                style={{ background: "rgba(196,80,46,0.12)", color: "#C4502E" }}>
                {lowStock.length} Critical
              </span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stockChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={T.line} />
                <XAxis dataKey="name"
                  tick={{ fontSize: 9, fill: T.brown }}
                  angle={-20} textAnchor="end" height={50} />
                <YAxis tick={{ fontSize: 12, fill: T.brown }} />
                <Tooltip contentStyle={{
                  borderRadius: "12px", border: `1px solid ${T.line}`,
                  background: T.card, color: T.charcoal,
                  boxShadow: "0 10px 30px rgba(0,0,0,0.1)"
                }} />
                <Bar dataKey="current" name="Current Stock"
                  fill={T.copper} radius={[6,6,0,0]} />
                <Bar dataKey="minimum" name="Min Stock"
                  fill={T.cream} radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <div className="rounded-2xl p-6"
            style={{ background: T.card, border: `1px solid ${T.line}`, boxShadow: "0 8px 28px -10px rgba(36,29,23,0.18)" }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-lg" style={{ color: T.charcoal }}>
                Low Stock Alert
              </h2>
              <span className="text-xs px-3 py-1 rounded-full font-semibold"
                style={{ background: T.cream, color: T.copperDark }}>
                {lowStock.length} Critical
              </span>
            </div>
            <div className="space-y-3">
              {lowStock.length === 0 ? (
                <p className="text-center py-8" style={{ color: T.brown }}>
                  All products are well stocked!
                </p>
              ) : lowStock.slice(0, 5).map(p => (
                <div key={p.productId}
                  className="flex items-center justify-between p-4 rounded-xl"
                  style={{
                    background: "linear-gradient(135deg, #FBF3E9, #F5E6D3)",
                    border: `1px solid ${T.line}`,
                  }}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{
                        background: "linear-gradient(145deg, #E8896F, #C4502E)",
                        boxShadow: "0 4px 10px rgba(196,80,46,0.35)",
                      }}>
                      <Package size={16} className="text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: T.charcoal }}>
                        {p.productName}
                      </p>
                      <p className="text-xs" style={{ color: T.brown }}>
                        Min: {p.reorderLevel} units
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold" style={{ color: T.copperDark }}>
                      {p.currentStock}
                    </p>
                    <p className="text-xs" style={{ color: T.brown }}>units left</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-6"
            style={{ background: T.card, border: `1px solid ${T.line}`, boxShadow: "0 8px 28px -10px rgba(36,29,23,0.18)" }}>
            <h2 className="font-bold text-lg mb-4" style={{ color: T.charcoal }}>
              Top Products by Value
            </h2>
            <div className="space-y-3">
              {myProducts
                .sort((a, b) =>
                  (b.price * b.currentStock) - (a.price * a.currentStock)
                )
                .slice(0, 5)
                .map((p, i) => (
                  <div key={p.productId}
                    className="flex items-center gap-3 p-3 rounded-xl"
                    style={{ background: T.creamSoft, border: `1px solid ${T.line}` }}>
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm text-white"
                      style={{
                        background: "linear-gradient(135deg, #E6C574, #D4A657)",
                        boxShadow: "0 3px 8px rgba(212,166,87,0.35)",
                      }}>
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: T.charcoal }}>
                        {p.productName}
                      </p>
                      <p className="text-xs" style={{ color: T.brown }}>
                        {p.category?.categoryName}
                      </p>
                    </div>
                    <p className="text-sm font-bold" style={{ color: T.copperDark }}>
                      ₹{((p.price || 0) * (p.currentStock || 0)).toLocaleString("en-IN")}
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
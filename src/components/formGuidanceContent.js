// Maps a field's `name` attribute to the guidance shown when the user focuses it.
// Add/edit entries here as you add more fields to your forms.

export const formGuidanceContent = {
  companyName: {
    title: "Company Name",
    message: "Enter your registered shop or business name. This appears on the dashboard and reports, so use the name your customers know you by.",
  },
  businessType: {
    title: "Business Type",
    message: "Choose the category that best fits your business (e.g. Pharmacy, Grocery, Electronics). This decides which product categories are shown later.",
  },
  branchName: {
    title: "Branch Name",
    message: "Give this branch a short, clear name (e.g. 'Hosur Branch'). If you add more branches later, use this same naming style so staff assignment stays consistent.",
  },
  city: {
    title: "City",
    message: "This usually auto-fills once you enter the pincode. Double-check it matches your actual branch location.",
  },
  pincode: {
    title: "Pincode",
    message: "Enter your 6-digit area pincode. City and State will fill in automatically — no need to type them.",
  },
  state: {
    title: "State",
    message: "This auto-fills from your pincode. Only change it manually if it looks incorrect.",
  },
  phone: {
    title: "Phone Number",
    message: "This will be your login ID going forward. Make sure it's a number you have access to — you'll receive an OTP here to log in.",
  },
  email: {
    title: "Email (Optional)",
    message: "Email is optional now. You can skip this and log in with just your phone number and OTP.",
  },
  fullName: {
    title: "Full Name",
    message: "Enter your full name as it should appear on your account. This is used for verification and support purposes.",
  },
  address: {
    title: "Address",
    message: "Enter your street address / building details. Combined with the pincode, this helps identify your branch location precisely.",
  },

  // ── Add Product fields ─────────────────────────────────────
  productName: {
    title: "Product Name",
    message: "Enter the exact product name as it should appear on the dashboard, invoices, and reports. Be specific — e.g. 'Amul Butter 500g' instead of just 'Butter'.",
  },
  category: {
    title: "Category",
    message: "Pick the category this product belongs to. Categories help organize your Products page and power the Forecast charts by category.",
  },
  price: {
    title: "Price",
    message: "Enter the selling price per unit in ₹. This is what shows on sales and invoices — not your purchase cost.",
  },
  currentStock: {
    title: "Current Stock",
    message: "Enter how many units you currently have. This number goes down automatically as sales are recorded.",
  },
  reorderLevel: {
    title: "Reorder Level",
    message: "When stock falls to or below this number, the product shows up in Low Stock Alerts. Set it based on how fast the item usually sells.",
  },
  supplier: {
    title: "Supplier",
    message: "Choose who you buy this product from. This is used in Purchase Orders so you know who to reorder from.",
  },

  // ── Add Staff fields ────────────────────────────────────────
  staffName: {
    title: "Staff Name",
    message: "Enter the full name of the staff member. This appears in their login and in activity logs for this branch.",
  },
  staffPhone: {
    title: "Staff Phone Number",
    message: "This becomes the staff member's login ID. Make sure it's a number they have access to for OTP login.",
  },
  staffBranch: {
    title: "Assign Branch",
    message: "Choose which branch this staff member belongs to. They'll only see products, sales, and inventory for this branch.",
  },
  staffRole: {
    title: "Role",
    message: "Choose the staff member's role. This may control what actions they're allowed to perform in the app.",
  },
};

// Fallback shown if a focused field has no specific entry above.
export const defaultGuidance = {
  title: "Need help?",
  message: "Fill in this field with the requested information. Click on any other field to see specific tips for it.",
};
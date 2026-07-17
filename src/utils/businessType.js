// src/utils/businessType.js

// 🔑 FIX: activeBranch matrum activeBusinessType namma plain strings
// ah localStorage la save pண்ணுறோம் (JSON objects illai), so JSON.parse
// venaam் — direct ah string ah padikkanum.

export const getUserBusinessType = () => {
  try {
    // Staff/Admin ella ku um login pண்ணும்போது idhu plain string ah save aagும்
    const activeBusinessType = localStorage.getItem("activeBusinessType");
    if (activeBusinessType) return activeBusinessType.toLowerCase();

    // Fallback: userData object la irundhு (Admin oda legacy businessType)
    const userData = localStorage.getItem("userData");
    if (!userData) return null;
    const parsed = JSON.parse(userData);
    return parsed.businessType ? parsed.businessType.toLowerCase() : null;
  } catch (err) {
    console.error("Error reading business type:", err);
    return null;
  }
};

export const getUserBranchName = () => {
  try {
    const activeBranch = localStorage.getItem("activeBranch");
    if (activeBranch) return activeBranch;
    return "Main Branch";
  } catch (err) {
    console.error("Error reading branch name:", err);
    return "Main Branch";
  }
};

export const getUserData = () => {
  try {
    const userData = localStorage.getItem("userData");
    const user = userData ? JSON.parse(userData) : {};
    const activeBranch = localStorage.getItem("activeBranch") || "";
    const activeBusinessType = localStorage.getItem("activeBusinessType") || "";

    return {
      ...user,
      branchName: activeBranch,
      businessType: activeBusinessType || user.businessType,
    };
  } catch (err) {
    console.error("Error reading user data:", err);
    return null;
  }
};

export const getUserId = () => {
  try {
    // 🔑 FIX: Products/Sales/Inventory ella um OWNER oda ID kீழ store
    // aagum (staff oda own id illai). Staff login pண்ணும்போது, userData
    // la irundhu ownerId (admin oda effective id) ah edukanum.
    const userData = localStorage.getItem("userData");
    if (userData) {
      const parsed = JSON.parse(userData);
      if (parsed.ownerId) return Number(parsed.ownerId);
      if (parsed.id) return Number(parsed.id);
    }

    // Fallback: raw userId (admin login pண்ணும்போது idhே ownerId ku samam்)
    const userId = localStorage.getItem("userId");
    return userId ? Number(userId) : null;
  } catch (err) {
    console.error("Error reading user id:", err);
    return null;
  }
};
// src/utils/businessType.js
export const getUserBusinessType = () => {
  try {
    // ✅ First check activeBranch (selected branch)
    const activeBranch = localStorage.getItem("activeBranch");
    if (activeBranch) {
      const parsed = JSON.parse(activeBranch);
      if (parsed.businessType) return parsed.businessType.toLowerCase();
    }
    // Fallback to userData
    const userData = localStorage.getItem("userData");
    if (!userData) return null;
    const parsed = JSON.parse(userData);
    return parsed.businessType ? parsed.businessType.toLowerCase() : null;
  } catch (err) {
    console.error("Error reading business type:", err);
    return null;
  }
};

export const getUserData = () => {
  try {
    // ✅ Return activeBranch merged with userData
    const userData = localStorage.getItem("userData");
    const activeBranch = localStorage.getItem("activeBranch");
    const user = userData ? JSON.parse(userData) : {};
    const branch = activeBranch ? JSON.parse(activeBranch) : {};
    return { ...user, ...branch };
  } catch (err) {
    console.error("Error reading user data:", err);
    return null;
  }
};
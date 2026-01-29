import { useState, useEffect } from "react";

import {
  FaWallet,
  FaMoneyBillWave,
  FaUsers,
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaCubes,
  FaNetworkWired,
  FaTree,
  FaDownload,
  FaSync,
  FaCrown,
  FaDatabase,
  FaServer,
  FaRobot,
  FaShieldAlt,
  FaExclamationTriangle,
  FaUserPlus,
  FaBoxOpen,
  FaLayerGroup,
  FaCoins,
  FaUserCheck,
  FaUserTimes,
  FaShoppingCart,
  FaArrowUp,
  FaArrowDown,
  FaPercent,
  FaFilter,
  FaSearch,
  FaEye,
  FaEdit,
  FaTrash,
  FaCheckCircle,
  FaTimesCircle,
  FaUserLock,
  FaUnlock,
  FaHistory,
  FaCalendarAlt,
  FaMoneyCheckAlt,
  FaRegChartBar,
} from "react-icons/fa";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import Swal from "sweetalert2";

export default function SuperAdminDashboard() {
  const [dashboardData, setDashboardData] = useState({
    companyBalance: 0,
    totalRevenue: 0,
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    totalTransactions: 0,
    totalNFTs: 0,
    totalPackages: 0,
    users: [],
    transactions: [],
    nfts: [],
    packages: [],
    mlmEarnings: [],
    mlmHierarchy: [],
    userGrowth: [],
    revenueDistribution: [],
    mlmLevels: [],
    nftStats: {},
    packageStats: {},
    revenueTrend: [],
    transactionTypes: [],
    recentTransactions: [],
    topPerformers: [],
    recentUsers: [],
    pendingWithdrawals: [],
  });

  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("month");
  const [selectedView, setSelectedView] = useState("overview");
  const [apiStatus, setApiStatus] = useState({});
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [statsLoading, setStatsLoading] = useState({
    users: true,
    transactions: true,
    nfts: true,
    packages: true,
  });

  const API_ENDPOINTS = [
    {
      name: "All Users",
      endpoint: "/api/auth/Getuser",
      key: "users",
      method: "GET",
      requiresAuth: false,
    },
    {
      name: "Company Transactions",
      endpoint: "/api/SuperAdmin/company-transactions",
      key: "companyTransactions",
      method: "GET",
      requiresAuth: true,
    },
    {
      name: "MLM Summary",
      endpoint: "/api/SuperAdmin/mlm-summary",
      key: "mlmSummary",
      method: "GET",
      requiresAuth: false,
    },
    {
      name: "Complete MLM Tree",
      endpoint: "/api/SuperAdmin/complete-mlm-tree",
      key: "mlmTree",
      method: "GET",
      requiresAuth: false,
    },

    {
      name: "All NFTs Admin",
      endpoint: "/api/admin/nfts",
      key: "adminNfts",
      method: "GET",
      requiresAuth: false,
    },
    {
      name: "Server Test",
      endpoint: "/test",
      key: "serverTest",
      method: "GET",
      requiresAuth: false,
    },
  ];

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  useEffect(() => {
    if (dashboardData.users) {
      const filtered = dashboardData.users.filter(
        (user) =>
          user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.referralCode?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
      setFilteredUsers(filtered);
    }
  }, [searchTerm, dashboardData.users]);

  const showSimpleMLMTree = () => {
    const mlmData = dashboardData.mlmHierarchy.hierarchy || [];

    if (mlmData.length === 0) {
      Swal.fire({
        icon: "info",
        text: "No network data available to display",
        confirmButtonColor: "#3b82f6",
      });
      return;
    }

    const generateSimpleTreeHTML = () => {
      let html = `
        <div style="text-align: left; max-height: 500px; overflow-y: auto; padding: 15px;">
          <div style="background: linear-gradient(135deg, #f8fafc, #e2e8f0); padding: 20px; border-radius: 15px; margin-bottom: 25px; text-align: center;">
            <h3 style="margin: 0 0 15px 0; color: #1e293b; font-size: 18px;">🌐 Network Overview</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 15px;">
              <div style="background: white; padding: 15px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <div style="font-size: 24px; font-weight: bold; color: #3b82f6;">${mlmData.length}</div>
                <div style="font-size: 12px; color: #64748b; margin-top: 5px;">Total Users</div>
              </div>
              <div style="background: white; padding: 15px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <div style="font-size: 24px; font-weight: bold; color: #10b981;">${mlmData.filter((u) => u.isActive).length}</div>
                <div style="font-size: 12px; color: #64748b; margin-top: 5px;">Active Users</div>
              </div>
              <div style="background: white; padding: 15px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
                <div style="font-size: 24px; font-weight: bold; color: #8b5cf6;">${mlmData.filter((u) => u.isRootUser).length}</div>
                <div style="font-size: 12px; color: #64748b; margin-top: 5px;">Root Users</div>
              </div>
            </div>
          </div>
          
          <div style="space-y: 15px;">
      `;

      mlmData.forEach((user, index) => {
        const isRoot = user.isRootUser;
        const bgColor = isRoot
          ? "linear-gradient(135deg, #3b82f6, #8b5cf6)"
          : "linear-gradient(135deg, #10b981, #059669)";
        const childrenCount = user.children?.length || 0;

        html += `
          <div style="background: white; border-radius: 15px; padding: 20px; margin-bottom: 15px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); border-left: 5px solid ${isRoot ? "#3b82f6" : "#10b981"};">
            <div style="display: flex; align-items: center; gap: 15px;">
              <div style="width: 50px; height: 50px; background: ${bgColor}; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 18px; position: relative;">
                ${user.name?.charAt(0) || "U"}
                ${isRoot ? '<div style="position: absolute; top: -5px; right: -5px; width: 20px; height: 20px; background: #fbbf24; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px;">👑</div>' : ""}
              </div>
              
              <div style="flex: 1;">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                  <h4 style="margin: 0; font-size: 16px; font-weight: bold; color: #1e293b;">${user.name || "Unknown User"}</h4>
                  ${isRoot ? '<span style="background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: bold;">ROOT</span>' : ""}
                  <span style="background: ${user.isActive ? "#dcfce7" : "#fee2e2"}; color: ${user.isActive ? "#166534" : "#dc2626"}; padding: 2px 8px; border-radius: 12px; font-size: 10px; font-weight: bold;">
                    ${user.isActive ? "🟢 Active" : "🔴 Inactive"}
                  </span>
                </div>
                
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; font-size: 13px; color: #64748b;">
                  <div><strong>📧 Email:</strong> ${user.email || "No email"}</div>
                  <div><strong>🔗 Code:</strong> <span style="font-family: monospace; color: #3b82f6;">${user.referralCode || "N/A"}</span></div>
                  <div><strong>👥 Children:</strong> <span style="color: #10b981; font-weight: bold;">${childrenCount}</span></div>
                  <div><strong>💰 Earnings:</strong> <span style="color: #059669; font-weight: bold;">$${user.totalEarnings || 0}</span></div>
                </div>
                
                ${
                  childrenCount > 0
                    ? `
                  <div style="margin-top: 12px; padding: 10px; background: #f8fafc; border-radius: 8px; border-left: 3px solid #10b981;">
                    <div style="font-size: 12px; color: #475569; font-weight: bold; margin-bottom: 5px;">👥 Network Members (${childrenCount}):</div>
                    <div style="font-size: 12px; color: #64748b;">
                      ${user.children?.map((child) => child.name || "Unknown").join(", ") || "No children data"}
                    </div>
                  </div>
                `
                    : ""
                }
              </div>
              
              <div style="text-align: center;">
                <div style="width: 40px; height: 40px; background: ${isRoot ? "linear-gradient(135deg, #fbbf24, #f59e0b)" : "linear-gradient(135deg, #8b5cf6, #a855f7)"}; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-bottom: 5px;">
                  L${isRoot ? "0" : "1"}
                </div>
                <div style="font-size: 10px; color: #64748b; font-weight: bold;">Level</div>
              </div>
            </div>
          </div>
        `;
      });

      html += `
          </div>
        </div>
      `;

      return html;
    };

    Swal.fire({
      title: "MLM Network Tree",
      html: generateSimpleTreeHTML(),
      width: 900,
      showCloseButton: true,
      confirmButtonText: "Close",
      confirmButtonColor: "#3b82f6",
      customClass: {
        popup: "rounded-3xl",
        title: "text-xl",
        confirmButton: "rounded-xl px-6 py-3",
      },
    });
  };

  const prepareMLMTableData = () => {
    if (!dashboardData.mlmHierarchy.hierarchy) return [];

    const tableData = [];

    dashboardData.mlmHierarchy.hierarchy.forEach((user) => {
      tableData.push({
        id: user.id,
        name: user.name || "Unknown User",
        email: user.email || "No email",
        referralCode: user.referralCode || "N/A",
        level: user.isRootUser ? 0 : 1,
        parentName: user.parent?.name || (user.isRootUser ? "Root" : "Unknown"),
        childrenCount: user.childrenCount || 0,
        isActive: user.isActive,
        totalEarnings: user.totalEarnings || 0,
        balance: user.balance || 0,
        children: user.children || [],
        fullUser: user,
        childUsers:
          user.children?.map((child) => child.name).join(", ") || "No children",
        childCount: user.children?.length || 0,
        type: user.isRootUser ? "root" : "child",
      });
    });

    return tableData;
  };

  const getAuthToken = () => {
    return localStorage.getItem("token") || sessionStorage.getItem("token");
  };

  const fetchAPI = async (endpoint, name, method = "GET", requiresAuth = true) => {
    try {
      const token = getAuthToken();
      const headers = requiresAuth ? { Authorization: `Bearer ${token}` } : {};
      
      const response = await fetch(`http://localhost:5000${endpoint}`, { 
        method,
        headers: {
          'Content-Type': 'application/json',
          ...headers
        }
      });
      
      const data = await response.json();
      
      return {
        success: response.ok,
        data: data,
        message: `${name} loaded successfully`,
      };
    } catch (error) {
      console.error(`${name} API Error:`, error);
      return {
        success: false,
        error: `${name} failed: ${error.message}`,
        message: `${name} failed: ${error.message}`,
        data: null,
      };
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = getAuthToken();
      if (!token) {
        setError("Authentication required. Please login to access dashboard");
        setLoading(false);
        setDashboardData({
          companyBalance: 0,
          totalRevenue: 0,
          totalUsers: 0,
          activeUsers: 0,
          inactiveUsers: 0,
          totalTransactions: 0,
          totalNFTs: 0,
          totalPackages: 0,
          users: [],
          transactions: [],
          nfts: [],
          packages: {},
          mlmEarnings: [],
          mlmHierarchy: {},
          userGrowth: [],
          revenueDistribution: [],
          mlmLevels: [],
          nftStats: {},
          packageStats: { distribution: [] },
          revenueTrend: [],
          transactionTypes: [],
          recentTransactions: [],
          topPerformers: [],
          recentUsers: [],
          pendingWithdrawals: [],
        });
        Swal.fire({
          icon: "warning",
          title: "Login Required",
          text: "Please login as Super Admin to view dashboard data",
        });
        return;
      }

      const apiPromises = API_ENDPOINTS.map(async (api) => {
        const result = await fetchAPI(
          api.endpoint,
          api.name,
          api.method,
          api.requiresAuth,
        );
        return { ...api, ...result };
      });

      const apiResults = await Promise.all(apiPromises);

      const statusUpdate = {};
      const resultsByKey = {};

      // Process each API result only once
      apiResults.forEach((result) => {
        statusUpdate[result.name] = {
          success: result.success,
          message: result.message,
          data: result.data,
        };
        // Only store the first successful result for each key
        if (!resultsByKey[result.key] && result.success) {
          resultsByKey[result.key] = result.data;
        }
      });

      setApiStatus(statusUpdate);

      const criticalAPIs = ["All Users", "Company Transactions"];
      const failedCriticalAPIs = apiResults.filter(
        (r) => criticalAPIs.includes(r.name) && !r.success,
      );

      if (failedCriticalAPIs.length === criticalAPIs.length) {
        setDashboardData({
          companyBalance: 0,
          totalRevenue: 0,
          totalUsers: 0,
          activeUsers: 0,
          inactiveUsers: 0,
          totalTransactions: 0,
          totalNFTs: 0,
          totalPackages: 0,
          users: [],
          transactions: [],
          nfts: [],
          packages: {},
          mlmEarnings: [],
          mlmHierarchy: {},
          userGrowth: [],
          revenueDistribution: [],
          mlmLevels: [],
          nftStats: {},
          packageStats: { distribution: [] },
          revenueTrend: [],
          transactionTypes: [],
          recentTransactions: [],
          topPerformers: [],
          recentUsers: [],
          pendingWithdrawals: [],
        });
        setError(
          "Unable to load dashboard data. Please check your authentication.",
        );
        Swal.fire({
          icon: "error",
          title: "Data Load Failed",
          text: "Unable to fetch dashboard data. Please login again.",
        });
        return;
      }

      const processedData = processAllApiData(resultsByKey);
      setDashboardData(processedData);

      const failedAPIs = apiResults.filter((r) => !r.success);
      if (failedAPIs.length > 0) {
        setError(
          `${failedAPIs.length} out of ${apiResults.length} APIs failed to load`,
        );
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setError(`Network error: ${error.message}`);
      setDashboardData({
        companyBalance: 0,
        totalRevenue: 0,
        totalUsers: 0,
        activeUsers: 0,
        inactiveUsers: 0,
        totalTransactions: 0,
        totalNFTs: 0,
        totalPackages: 0,
        users: [],
        transactions: [],
        nfts: [],
        packages: {},
        mlmEarnings: [],
        mlmHierarchy: {},
        userGrowth: [],
        revenueDistribution: [],
        mlmLevels: [],
        nftStats: {},
        packageStats: { distribution: [] },
        revenueTrend: [],
        transactionTypes: [],
        recentTransactions: [],
        topPerformers: [],
        recentUsers: [],
        pendingWithdrawals: [],
      });
      Swal.fire({
        icon: "error",
        title: "Connection Error",
        text: "Unable to connect to server. Please check your network.",
      });
    } finally {
      setLoading(false);
      setStatsLoading({
        users: false,
        transactions: false,
        nfts: false,
        packages: false,
      });
    }
  };

  const processAllApiData = (results) => {
    // Get users data
    const usersResult = results.users;
    const users = usersResult?.data?.data || usersResult?.data || [];
    const totalUsers = Array.isArray(users) ? users.length : 0;
    const activeUsers = Array.isArray(users) ? users.filter((u) => u.isActive).length : 0;
    const inactiveUsers = totalUsers - activeUsers;

    // Get company transactions data using exact API response structure
    const companyResult = results.companyTransactions;
    const companyData = companyResult || {};
    const allTransactions = companyData.transactions || [];
    const summary = companyData.summary || {};
    const graphData = companyData.graph || {};
    const companyWallet = companyData.companyWallet || "";
    
    // Calculate Company Balance correctly: Total Income - Total Payouts
    const totalIncome = summary.totalIncome || 0; // Only API data
    const totalPayouts = summary.totalPayouts || 0; // Only API data
    const companyBalance = totalIncome - totalPayouts;
    const totalRevenue = totalIncome;
    const totalEarnings = summary.totalEarnings || 0;
    const totalTransactions = summary.transactionCount || allTransactions.length;

    // Get MLM data from graph section of company-transactions API
    const mlmTreeResult = results.mlmTree;
    const mlmSummaryResult = results.mlmSummary;
    const mlmHierarchy = {
      data: {
        hierarchy: mlmTreeResult?.data?.hierarchy || [],
        stats: graphData.stats || mlmSummaryResult?.data?.stats || {
          totalUsers: graphData.stats?.totalUsers || 0,
          activeUsers: graphData.stats?.activeUsers || 0,
          rootUsers: graphData.stats?.rootUsers || 0
        }
      }
    };

    // Get admin dashboard data
    const adminResult = results.adminDashboard;
    const adminData = adminResult?.data || {};

    // Get NFT data
    const nftResult = results.adminNfts;
    const allNFTs = nftResult?.data?.nfts || [];
    const nftStats = {
      total: allNFTs.length,
      listed: allNFTs.filter(n => n.status === "listed").length,
      sold: allNFTs.filter(n => n.status === "sold").length,
      holding: allNFTs.filter(n => n.status === "hold").length,
      locked: allNFTs.filter(n => n.status === "locked").length,
      totalVolume: allNFTs.reduce((sum, n) => sum + (n.sellPrice || n.price || 0), 0),
      avgPrice: allNFTs.length > 0 ? allNFTs.reduce((sum, n) => sum + (n.sellPrice || n.price || 0), 0) / allNFTs.length : 0
    };

    // Process revenue distribution from actual transaction data
    const registrationTransactions = allTransactions.filter(tx => tx.type === "Registration");
    const nftTransactions = allTransactions.filter(tx => tx.type === "NFT Sale");
    const upgradeTransactions = allTransactions.filter(tx => tx.type === "Upgrade");
    const otherTransactions = allTransactions.filter(tx => !['Registration', 'NFT Sale', 'Upgrade'].includes(tx.type));
    
    const registrationRevenue = registrationTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount || 0), 0);
    const nftRevenue = nftTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount || 0), 0);
    const upgradeRevenue = upgradeTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount || 0), 0);
    const otherRevenue = otherTransactions.reduce((sum, tx) => sum + Math.abs(tx.amount || 0), 0);
    
    const revenueDistribution = [
      { name: "Registrations", value: registrationRevenue, color: "#3b82f6" },
      { name: "NFT Sales", value: nftRevenue, color: "#8b5cf6" },
      { name: "Upgrades", value: upgradeRevenue, color: "#10b981" },
      { name: "Other", value: otherRevenue, color: "#f59e0b" }
    ].filter(item => item.value > 0);

    const userGrowth = generateUserGrowth(users, timeRange);
    const revenueTrend = generateRevenueTrend(allTransactions, timeRange);
    const transactionTypes = calculateTransactionTypes(allTransactions);
    const recentTransactions = allTransactions.slice(-20).reverse();

    return {
      companyBalance,
      totalRevenue,
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalTransactions,
      totalNFTs: allNFTs.length,
      totalPackages: upgradeTransactions.length,
      totalIncome,
      totalPayouts,
      netProfit: companyBalance,
      users,
      transactions: allTransactions,
      nfts: allNFTs,
      packages: {},
      mlmEarnings: [],
      mlmHierarchy,
      userGrowth,
      revenueDistribution,
      mlmLevels: [],
      nftStats,
      packageStats: { 
        distribution: upgradeTransactions.map(tx => ({
          name: tx.description || 'Package Upgrade',
          users: 1,
          amount: Math.abs(tx.amount || 0)
        })), 
        totalUpgrades: upgradeTransactions.length, 
        plans: {} 
      },
      revenueTrend,
      transactionTypes,
      recentTransactions,
      topPerformers: users.slice(0, 10).map(user => ({
        id: user._id || user.id,
        name: user.name || "Unknown",
        email: user.email || "No email",
        referralCode: user.referralCode || "N/A",
        balance: user.balance || 0,
        active: user.isActive,
        package: user.currentPlan || "basic"
      })),
      recentUsers: users.slice(0, 10),
      pendingWithdrawals: []
    };
  };

  const generateUserGrowth = (users, range) => {
    const days = range === "week" ? 7 : range === "month" ? 30 : 90;
    const growth = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      const dayUsers = users.filter((u) => {
        if (!u.createdAt) return false;
        const userDate = new Date(u.createdAt);
        return userDate.toDateString() === date.toDateString();
      });

      growth.push({
        date: dateStr,
        total: dayUsers.length,
        active: dayUsers.filter((u) => u.isActive).length,
        new: dayUsers.filter((u) => {
          const joinDate = new Date(u.createdAt);
          return joinDate.toDateString() === date.toDateString();
        }).length,
      });
    }

    return growth;
  };

  const generateRevenueTrend = (transactions, range) => {
    const days = range === "week" ? 7 : range === "month" ? 30 : 90;
    const trend = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      const dayTransactions = transactions.filter((tx) => {
        if (!tx.createdAt) return false;
        const txDate = new Date(tx.createdAt);
        return txDate.toDateString() === date.toDateString();
      });

      const dayRevenue = dayTransactions.reduce((sum, tx) => {
        const amount = Math.abs(tx.amount || 0);
        if (tx.type !== "withdrawal") {
          return sum + amount;
        }
        return sum;
      }, 0);

      trend.push({
        date: dateStr,
        revenue: dayRevenue,
        transactions: dayTransactions.length,
      });
    }

    return trend;
  };

  const calculateTransactionTypes = (transactions) => {
    const types = {};

    transactions.forEach((tx) => {
      const type = tx.type || "unknown";
      types[type] = (types[type] || 0) + 1;
    });

    return Object.keys(types).map((type) => ({
      name: type,
      value: types[type],
      amount: transactions
        .filter((t) => t.type === type)
        .reduce((sum, t) => sum + Math.abs(t.amount || 0), 0),
    }));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat("en-US").format(num);
  };

  const forceRefresh = async () => {
    Swal.fire({
      title: "Refreshing Data",
      text: "Fetching latest data from all APIs...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    await fetchDashboardData();

    Swal.fire({
      icon: "success",
      title: "Data Refreshed",
      text: "All data has been updated successfully",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const exportData = (type = "all") => {
    let dataStr, fileName;

    switch (type) {
      case "users":
        dataStr = JSON.stringify(dashboardData.users, null, 2);
        fileName = `mlm-users-${new Date().toISOString().split("T")[0]}.json`;
        break;
      case "transactions":
        dataStr = JSON.stringify(dashboardData.transactions, null, 2);
        fileName = `mlm-transactions-${new Date().toISOString().split("T")[0]}.json`;
        break;
      case "nfts":
        dataStr = JSON.stringify(dashboardData.nfts, null, 2);
        fileName = `mlm-nfts-${new Date().toISOString().split("T")[0]}.json`;
        break;
      default:
        dataStr = JSON.stringify(dashboardData, null, 2);
        fileName = `mlm-dashboard-full-${new Date().toISOString().split("T")[0]}.json`;
    }

    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);
    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", fileName);
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);

    Swal.fire({
      icon: "success",
      title: "Data Exported",
      text: `${fileName} has been downloaded`,
      timer: 2000,
      showConfirmButton: false,
    });
  };

  const handleUserAction = async (userId, action) => {
    try {
      let result;

      switch (action) {
        case "activate":
          result = await Swal.fire({
            title: "Activate User?",
            text: "This will activate the user account",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, activate",
            cancelButtonText: "Cancel",
          });

          if (result.isConfirmed) {
            // Mock API call for user activation
            console.log(`Activating user ${userId}`);
            Swal.fire("Activated!", "User has been activated.", "success");
            forceRefresh();
          }
          break;

        case "deactivate":
          result = await Swal.fire({
            title: "Deactivate User?",
            text: "This will deactivate the user account",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, deactivate",
            cancelButtonText: "Cancel",
          });

          if (result.isConfirmed) {
            // Mock API call for user deactivation
            console.log(`Deactivating user ${userId}`);
            Swal.fire("Deactivated!", "User has been deactivated.", "success");
            forceRefresh();
          }
          break;

        case "delete":
          result = await Swal.fire({
            title: "Delete User?",
            text: "This action cannot be undone!",
            icon: "error",
            showCancelButton: true,
            confirmButtonText: "Yes, delete",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#dc2626",
          });

          if (result.isConfirmed) {
            // Mock API call for user deletion
            console.log(`Deleting user ${userId}`);
            Swal.fire("Deleted!", "User has been deleted.", "success");
            forceRefresh();
          }
          break;
      }
    } catch (error) {
      Swal.fire(
        "Error",
        error.message || "An error occurred",
        "error",
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center space-y-6">
          <div className="relative">
            <div className="w-32 h-32 border-8 border-gray-200 dark:border-gray-700 rounded-full"></div>
            <div className="w-32 h-32 border-8 border-transparent border-t-blue-500 border-r-purple-500 rounded-full animate-spin absolute top-0"></div>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">
              Loading MLM Dashboard
            </p>
            <p className="text-gray-500 dark:text-gray-400 mt-2">
              Fetching data from APIs...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4 md:p-6">
      <div className="max-w-8xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg">
              <FaCrown className="text-2xl text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                MLM Super Admin Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Real-time analytics • {Object.keys(apiStatus).length} APIs
                connected
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            >
              <option value="week">Last 7 Days</option>
              <option value="month">Last 30 Days</option>
              <option value="quarter">Last 90 Days</option>
            </select>

            <button
              onClick={forceRefresh}
              className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <FaSync className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              onClick={() => exportData()}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-lg transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <FaDownload />
              Export
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-6 py-4 rounded-xl flex items-center justify-between backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <FaExclamationTriangle className="text-red-500" />
              <span>{error}</span>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700 text-xl"
            >
              ×
            </button>
          </div>
        )}

        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Company Balance */}
          <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm opacity-90 font-medium">
                  Company Balance
                </p>
                <h3 className="text-2xl md:text-3xl font-bold mt-2">
                  {formatCurrency(dashboardData.companyBalance || 0)}
                </h3>
              </div>
              <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                <FaWallet className="text-2xl" />
              </div>
            </div>
            <div className="flex justify-between text-sm">
              <div>
                <p className="opacity-75">Income</p>
                <p className="font-semibold">
                  {formatCurrency(dashboardData.totalIncome || 0)}
                </p>
              </div>
              <div>
                <p className="opacity-75">Payouts</p>
                <p className="font-semibold">
                  {formatCurrency(dashboardData.totalPayouts || 0)}
                </p>
              </div>
            </div>
          </div>

          {/* Total Users */}
          <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm opacity-90 font-medium">Total Users</p>
                <h3 className="text-2xl md:text-3xl font-bold mt-2">
                  {formatNumber(dashboardData.totalUsers)}
                </h3>
              </div>
              <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                <FaUsers className="text-2xl" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="opacity-75">Active</span>
                <span className="font-semibold">
                  {dashboardData.activeUsers}
                </span>
              </div>
              <div className="w-full bg-blue-500/30 rounded-full h-2">
                <div
                  className="h-2 bg-white rounded-full transition-all duration-1000"
                  style={{
                    width: `${dashboardData.totalUsers > 0 ? (dashboardData.activeUsers / dashboardData.totalUsers) * 100 : 0}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* Revenue */}
          <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm opacity-90 font-medium">Total Revenue</p>
                <h3 className="text-2xl md:text-3xl font-bold mt-2">
                  {formatCurrency(dashboardData.totalRevenue)}
                </h3>
              </div>
              <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                <FaMoneyBillWave className="text-2xl" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="opacity-75">Transactions</span>
                <span className="font-semibold">
                  {dashboardData.totalTransactions}
                </span>
              </div>
              <div className="w-full bg-emerald-500/30 rounded-full h-2">
                <div
                  className="h-2 bg-white rounded-full transition-all duration-1000"
                  style={{
                    width: `${Math.min((dashboardData.totalTransactions / 100) * 100, 100)}%`,
                  }}
                ></div>
              </div>
            </div>
          </div>

          {/* NFTs */}
          <div className="bg-gradient-to-br from-amber-600 via-amber-700 to-amber-800 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm opacity-90 font-medium">
                  NFT Marketplace
                </p>
                <h3 className="text-2xl md:text-3xl font-bold mt-2">
                  {formatNumber(dashboardData.totalNFTs)}
                </h3>
              </div>
              <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                <FaCubes className="text-2xl" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="opacity-75">Listed</p>
                <p className="font-semibold">
                  {dashboardData.nftStats?.listed || 0}
                </p>
              </div>
              <div>
                <p className="opacity-75">Volume</p>
                <p className="font-semibold">
                  {formatCurrency(dashboardData.nftStats?.totalVolume || 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="flex flex-wrap">
            {[
              { id: "overview", label: "Overview", icon: FaChartBar },
              { id: "users", label: "Users", icon: FaUsers },
              { id: "transactions", label: "Transactions", icon: FaChartLine },
              { id: "revenue", label: "Revenue", icon: FaMoneyBillWave },
              { id: "nft", label: "NFT Market", icon: FaCubes },
              { id: "packages", label: "Packages", icon: FaBoxOpen },
              { id: "mlm", label: "MLM Network", icon: FaNetworkWired },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedView(tab.id)}
                  className={`flex-1 min-w-[120px] px-4 py-3 font-medium transition-all flex flex-col items-center gap-2 ${
                    selectedView === tab.id
                      ? "bg-gradient-to-r from-blue-600 to-blue-700 text-white"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  <Icon className="text-lg" />
                  <span className="text-sm">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          {/* Overview Tab */}
          {selectedView === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Distribution */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Revenue Distribution
                    </h3>
                    <FaChartPie className="text-blue-500" />
                  </div>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%" minWidth={300} minHeight={200}>
                      <PieChart>
                        <Pie
                          data={dashboardData.revenueDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                          label={({ name, percent }) =>
                            `${name}: ${(percent * 100).toFixed(0)}%`
                          }
                        >
                          {dashboardData.revenueDistribution.map(
                            (entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ),
                          )}
                        </Pie>
                        <Tooltip
                          formatter={(value) => formatCurrency(value)}
                          contentStyle={{
                            background: "rgba(0, 0, 0, 0.8)",
                            border: "none",
                            borderRadius: "8px",
                            backdropFilter: "blur(4px)",
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* User Growth */}
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      User Growth Trend
                    </h3>
                    <FaChartLine className="text-emerald-500" />
                  </div>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%" minWidth={300} minHeight={200}>
                      <AreaChart data={dashboardData.userGrowth}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                        <XAxis
                          dataKey="date"
                          stroke="#6b7280"
                          tick={{ fill: "#6b7280" }}
                        />
                        <YAxis stroke="#6b7280" tick={{ fill: "#6b7280" }} />
                        <Tooltip
                          contentStyle={{
                            background: "rgba(0, 0, 0, 0.8)",
                            border: "none",
                            borderRadius: "8px",
                            backdropFilter: "blur(4px)",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="total"
                          stroke="#3b82f6"
                          fill="#3b82f6"
                          fillOpacity={0.3}
                          name="Total Users"
                        />
                        <Area
                          type="monotone"
                          dataKey="active"
                          stroke="#10b981"
                          fill="#10b981"
                          fillOpacity={0.3}
                          name="Active Users"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Recent Transactions
                  </h3>
                  <button
                    onClick={() => setSelectedView("transactions")}
                    className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View All
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="pb-3 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          Type
                        </th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          Amount
                        </th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          Date
                        </th>
                        <th className="pb-3 text-left text-sm font-medium text-gray-600 dark:text-gray-400">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardData.recentTransactions
                        .slice(0, 5)
                        .map((tx, index) => (
                          <tr
                            key={index}
                            className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-100/50 dark:hover:bg-gray-700/50"
                          >
                            <td className="py-3">
                              <span
                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                  tx.type === "deposit"
                                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                    : tx.type === "withdrawal"
                                      ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                                      : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                                }`}
                              >
                                {tx.type}
                              </span>
                            </td>
                            <td className="py-3">
                              <span
                                className={`font-medium ${
                                  tx.amount > 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}
                              >
                                {formatCurrency(Math.abs(tx.amount))}
                              </span>
                            </td>
                            <td className="py-3 text-sm text-gray-600 dark:text-gray-400">
                              {formatDate(tx.createdAt)}
                            </td>
                            <td className="py-3">
                              <span
                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                  tx.status === "completed"
                                    ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                                    : tx.status === "pending"
                                      ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                                      : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                                }`}
                              >
                                {tx.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          {/* Users Tab */}
          {selectedView === "users" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    User Management
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {dashboardData.totalUsers} total users •{" "}
                    {dashboardData.activeUsers} active
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-64"
                    />
                  </div>
                  <button
                    onClick={() => exportData("users")}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2"
                  >
                    <FaDownload />
                    Export
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        User
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Email
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Balance
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Package
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {filteredUsers.length > 0 ? (
                      filteredUsers.map((user) => (
                        <tr
                          key={user._id || user.id}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                        >
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {user.name || "N/A"}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Ref: {user.referralCode || "N/A"}
                              </p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                            {user.email || "N/A"}
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">
                              {formatCurrency(user.balance || 0)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                user.isActive
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                                  : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                              }`}
                            >
                              {user.isActive ? "Active" : "Inactive"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                              {user.currentPlan || "basic"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() =>
                                  handleUserAction(
                                    user._id || user.id,
                                    user.isActive ? "deactivate" : "activate",
                                  )
                                }
                                className={`p-2 rounded-lg ${
                                  user.isActive
                                    ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                                    : "text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                                }`}
                                title={
                                  user.isActive ? "Deactivate" : "Activate"
                                }
                              >
                                {user.isActive ? (
                                  <FaUserTimes />
                                ) : (
                                  <FaUserCheck />
                                )}
                              </button>
                              <button
                                onClick={() =>
                                  handleUserAction(
                                    user._id || user.id,
                                    "delete",
                                  )
                                }
                                className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                                title="Delete User"
                              >
                                <FaTrash />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-6 py-12 text-center">
                          <div className="text-gray-500 dark:text-gray-400">
                            <FaUsers className="text-3xl mx-auto mb-3 opacity-50" />
                            <p>No users found</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {/* Transactions Tab */}
          {selectedView === "transactions" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Company Transaction History
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {dashboardData.transactions.length} total transactions • Total Earnings: {formatCurrency(dashboardData.totalRevenue)}
                  </p>
                </div>
                <button
                  onClick={() => exportData("transactions")}
                  className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2"
                >
                  <FaDownload />
                  Export Transactions
                </button>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        User
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Type
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Amount
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Company Share
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Parent
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                        Description
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {dashboardData.transactions.length > 0 ? (
                      dashboardData.transactions.map((tx, index) => (
                        <tr
                          key={tx.id || index}
                          className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                        >
                          <td className="px-4 py-3">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {tx.user?.name || "Unknown"}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {tx.user?.email || "No email"}
                              </p>
                              <p className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                                {tx.user?.code || "N/A"}
                              </p>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                tx.type === "Registration"
                                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                  : tx.type === "Upgrade"
                                    ? "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300"
                                    : tx.type === "Parent Payout"
                                      ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                                      : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                              }`}
                            >
                              {tx.type || "Transaction"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`font-medium ${
                                tx.amount > 0
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-red-600 dark:text-red-400"
                              }`}
                            >
                              {tx.amount > 0 ? "+" : ""}{formatCurrency(tx.amount || 0)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-medium text-emerald-600 dark:text-emerald-400">
                              {formatCurrency(tx.companyShare || 0)}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {tx.parent ? (
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {tx.parent.name}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {tx.parent.code}
                                </p>
                              </div>
                            ) : (
                              <span className="text-sm text-gray-500 dark:text-gray-400">No parent</span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                            {formatDate(tx.date)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                tx.status === "completed"
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                                  : tx.status === "pending"
                                    ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                                    : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                              }`}
                            >
                              {tx.status || "unknown"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">
                            {tx.description || "No description"}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="8" className="px-6 py-12 text-center">
                          <div className="text-gray-500 dark:text-gray-400">
                            <FaDatabase className="text-3xl mx-auto mb-3 opacity-50" />
                            <p>No transactions found</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Transaction Summary */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90">Total Earnings</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(dashboardData.totalRevenue || 0)}
                      </p>
                    </div>
                    <FaMoneyBillWave className="text-2xl opacity-80" />
                  </div>
                </div>
                <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90">Total Income</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(dashboardData.totalIncome || 0)}
                      </p>
                    </div>
                    <FaArrowUp className="text-2xl opacity-80" />
                  </div>
                </div>
                <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90">Total Payouts</p>
                      <p className="text-xl font-bold">
                        {formatCurrency(dashboardData.totalPayouts || 0)}
                      </p>
                    </div>
                    <FaArrowDown className="text-2xl opacity-80" />
                  </div>
                </div>
                <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm opacity-90">Transaction Count</p>
                      <p className="text-xl font-bold">
                        {dashboardData.transactions.length}
                      </p>
                    </div>
                    <FaRegChartBar className="text-2xl opacity-80" />
                  </div>
                </div>
              </div>
            </div>
          )}
       
          {/* Revenue Tab */}
          {selectedView === "revenue" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-sm opacity-90 font-medium">
                        Total Revenue
                      </p>
                      <h3 className="text-2xl md:text-3xl font-bold mt-2">
                        {formatCurrency(dashboardData.totalRevenue)}
                      </h3>
                    </div>
                    <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <FaMoneyBillWave className="text-2xl" />
                    </div>
                  </div>
                  <p className="text-xs opacity-90">From all sources</p>
                </div>

                <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-sm opacity-90 font-medium">
                        Company Balance
                      </p>
                      <h3 className="text-2xl md:text-3xl font-bold mt-2">
                        {formatCurrency(dashboardData.companyBalance)}
                      </h3>
                    </div>
                    <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <FaWallet className="text-2xl" />
                    </div>
                  </div>
                  <p className="text-xs opacity-90">Net company profit</p>
                </div>

                <div className="bg-gradient-to-br from-purple-600 via-purple-700 to-purple-800 rounded-xl p-6 text-white shadow-xl hover:shadow-2xl transition-all duration-300">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-sm opacity-90 font-medium">
                        Avg. Transaction
                      </p>
                      <h3 className="text-2xl md:text-3xl font-bold mt-2">
                        {formatCurrency(
                          dashboardData.totalTransactions > 0
                            ? dashboardData.totalRevenue /
                                dashboardData.totalTransactions
                            : 0,
                        )}
                      </h3>
                    </div>
                    <div className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <FaChartLine className="text-2xl" />
                    </div>
                  </div>
                  <p className="text-xs opacity-90">Per transaction</p>
                </div>
              </div>

              {/* Revenue Sources */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                  Revenue Sources
                </h3>
                {dashboardData.revenueDistribution.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dashboardData.revenueDistribution.map((source, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: source.color }}
                            ></div>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {source.name}
                            </span>
                          </div>
                          <span
                            className="text-lg font-bold"
                            style={{ color: source.color }}
                          >
                            {formatCurrency(source.value)}
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="h-2 rounded-full transition-all duration-1000"
                            style={{
                              width: `${(source.value / dashboardData.totalRevenue) * 100}%`,
                              backgroundColor: source.color,
                            }}
                          ></div>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                          {(
                            (source.value / dashboardData.totalRevenue) *
                            100
                          ).toFixed(1)}
                          % of total revenue
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <FaChartPie className="text-3xl text-gray-400 mx-auto mb-3 opacity-50" />
                    <p className="text-gray-500 dark:text-gray-400">
                      No revenue data available
                    </p>
                  </div>
                )}
              </div>

              {/* Revenue Trend Chart */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                  Revenue Trend ({timeRange})
                </h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dashboardData.revenueTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis
                        dataKey="date"
                        tick={{ fill: "#6b7280" }}
                        stroke="#6b7280"
                      />
                      <YAxis tick={{ fill: "#6b7280" }} stroke="#6b7280" />
                      <Tooltip formatter={(value) => formatCurrency(value)} />
                      <Legend />
                      <Bar
                        dataKey="revenue"
                        fill="#8b5cf6"
                        name="Revenue"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="transactions"
                        fill="#3b82f6"
                        name="Transactions"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Transaction Types Distribution */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                  Transaction Types Distribution
                </h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dashboardData.transactionTypes}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis
                        dataKey="name"
                        tick={{ fill: "#6b7280" }}
                        stroke="#6b7280"
                      />
                      <YAxis tick={{ fill: "#6b7280" }} stroke="#6b7280" />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="value"
                        fill="#3b82f6"
                        name="Count"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="amount"
                        fill="#10b981"
                        name="Amount"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}
          {/* NFT Market Tab */}
          {selectedView === "nft" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* NFT Stats */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      NFT Market Statistics
                    </h3>
                    <FaCubes className="text-emerald-500" />
                  </div>
                  {dashboardData.nftStats.total > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Total NFTs
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {dashboardData.nftStats.total}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Listed for Sale
                        </span>
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {dashboardData.nftStats.listed}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Sold NFTs
                        </span>
                        <span className="font-medium text-emerald-600 dark:text-emerald-400">
                          {dashboardData.nftStats.sold}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Currently Holding
                        </span>
                        <span className="font-medium text-amber-600 dark:text-amber-400">
                          {dashboardData.nftStats.holding}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Locked NFTs
                        </span>
                        <span className="font-medium text-red-600 dark:text-red-400">
                          {dashboardData.nftStats.locked}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Total Volume
                        </span>
                        <span className="font-medium text-purple-600 dark:text-purple-400">
                          {formatCurrency(dashboardData.nftStats.totalVolume)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Average Price
                        </span>
                        <span className="font-medium text-indigo-600 dark:text-indigo-400">
                          {formatCurrency(dashboardData.nftStats.avgPrice)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FaCubes className="text-3xl text-gray-400 mx-auto mb-3 opacity-50" />
                      <p className="text-gray-500 dark:text-gray-400">
                        No NFT data available
                      </p>
                    </div>
                  )}
                </div>

                {/* NFT Status Distribution */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    NFT Status Distribution
                  </h3>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            {
                              name: "Listed",
                              value: dashboardData.nftStats.listed || 0,
                              color: "#3b82f6",
                            },
                            {
                              name: "Sold",
                              value: dashboardData.nftStats.sold || 0,
                              color: "#10b981",
                            },
                            {
                              name: "Holding",
                              value: dashboardData.nftStats.holding || 0,
                              color: "#f59e0b",
                            },
                            {
                              name: "Locked",
                              value: dashboardData.nftStats.locked || 0,
                              color: "#ef4444",
                            },
                          ].filter((item) => item.value > 0)}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) =>
                            `${name}: ${(percent * 100).toFixed(0)}%`
                          }
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {["#3b82f6", "#10b981", "#f59e0b", "#ef4444"].map(
                            (color, index) => (
                              <Cell key={`cell-${index}`} fill={color} />
                            ),
                          )}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent NFT Transactions */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Recent NFT Transactions
                  </h3>
                  <button
                    onClick={() => exportData("nfts")}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-lg hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 flex items-center gap-2 text-sm"
                  >
                    <FaDownload />
                    Export NFTs
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                          NFT ID
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                          Status
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                          Buy Price
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                          Sell Price
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                          Profit
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700 dark:text-gray-300">
                          Created
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {dashboardData.nfts.length > 0 ? (
                        dashboardData.nfts.slice(0, 10).map((nft, index) => (
                          <tr
                            key={index}
                            className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                          >
                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 font-mono">
                              {nft.nftId?.substring(0, 20) || "N/A"}...
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                  nft.status === "listed"
                                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                                    : nft.status === "sold"
                                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                                      : nft.status === "hold"
                                        ? "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300"
                                        : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
                                }`}
                              >
                                {nft.status || "unknown"}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-medium text-gray-900 dark:text-white">
                                {formatCurrency(nft.buyPrice || 0)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(nft.sellPrice || 0)}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`font-medium ${
                                  (nft.sellPrice || 0) - (nft.buyPrice || 0) > 0
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-red-600 dark:text-red-400"
                                }`}
                              >
                                {formatCurrency(
                                  (nft.sellPrice || 0) - (nft.buyPrice || 0),
                                )}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                              {formatDate(nft.createdAt)}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="6" className="px-6 py-12 text-center">
                            <div className="text-gray-500 dark:text-gray-400">
                              <FaCubes className="text-3xl mx-auto mb-3 opacity-50" />
                              <p>No NFT transactions found</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          {/* Packages Tab */}
          {selectedView === "packages" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Package Distribution */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Package Distribution
                  </h3>
                  {dashboardData.packageStats.distribution.length > 0 ? (
                    <div className="h-210">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={dashboardData.packageStats.distribution}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#374151"
                          />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: "#6b7280" }}
                            stroke="#6b7280"
                          />
                          <YAxis tick={{ fill: "#6b7280" }} stroke="#6b7280" />
                          <Tooltip />
                          <Legend />
                          <Bar
                            dataKey="users"
                            fill="#3b82f6"
                            name="Users"
                            radius={[4, 4, 0, 0]}
                          />
                          <Bar
                            dataKey="amount"
                            fill="#10b981"
                            name="Amount ($)"
                            radius={[4, 4, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <FaBoxOpen className="text-3xl text-gray-400 mx-auto mb-3 opacity-50" />
                      <p className="text-gray-500 dark:text-gray-400">
                        No package data available
                      </p>
                    </div>
                  )}
                </div>

                {/* Available Packages */}
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Available Investment Plans
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(dashboardData.packages).map(
                      ([planName, planData]) => (
                        <div
                          key={planName}
                          className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-300"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white capitalize">
                                {planName.replace("plan", "Plan ")}
                              </h4>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                {planData.dailyLimit
                                  ? `Daily Limit: ${formatCurrency(planData.dailyLimit)}`
                                  : ""}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                {formatCurrency(planData.amount)}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Investment
                              </p>
                            </div>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className="h-2 bg-blue-500 rounded-full transition-all duration-1000"
                              style={{
                                width: `${(planData.amount / Math.max(...Object.values(dashboardData.packages).map((p) => p.amount))) * 100}%`,
                              }}
                            ></div>
                          </div>
                          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mt-2">
                            <span>
                              {dashboardData.packageStats.distribution.find(
                                (p) => p.name === planName,
                              )?.users || 0}{" "}
                              users
                            </span>
                            <span>
                              Total Limit:{" "}
                              {formatCurrency(planData.totalLimit || 0)}
                            </span>
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>

              {/* Package Upgrade Stats */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                  Package Upgrade Statistics
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg p-6 text-white text-center shadow-lg">
                    <p className="text-3xl font-bold">
                      {dashboardData.totalPackages}
                    </p>
                    <p className="text-sm opacity-90 mt-2">Total Upgrades</p>
                    <p className="text-xs opacity-75 mt-1">
                      {(
                        (dashboardData.totalPackages /
                          dashboardData.totalUsers) *
                          100 || 0
                      ).toFixed(1)}
                      % of users
                    </p>
                  </div>

                  <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-lg p-6 text-white text-center shadow-lg">
                    <p className="text-3xl font-bold">
                      {formatCurrency(
                        dashboardData.packageStats.distribution.reduce(
                          (sum, pkg) => sum + pkg.amount * pkg.users,
                          0,
                        ),
                      )}
                    </p>
                    <p className="text-sm opacity-90 mt-2">
                      Total Package Value
                    </p>
                    <p className="text-xs opacity-75 mt-1">From all upgrades</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-lg p-6 text-white text-center shadow-lg">
                    <p className="text-3xl font-bold">
                      {dashboardData.packageStats.distribution.length}
                    </p>
                    <p className="text-sm opacity-90 mt-2">Active Plans</p>
                    <p className="text-xs opacity-75 mt-1">
                      Different package types
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* MLM Network Tab - Existing code remains the same... */}
          {/* MLM Network Tab */}
          {selectedView === "mlm" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl p-6 text-white shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <FaUsers className="text-2xl opacity-80" />
                    <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">
                      NETWORK
                    </span>
                  </div>
                  <p className="text-sm opacity-90">Total Network Users</p>
                  <h3 className="text-2xl font-bold mt-2">
                    {dashboardData.mlmHierarchy.stats?.totalUsers || 0}
                  </h3>
                </div>

                <div className="bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-xl p-6 text-white shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <FaUserCheck className="text-2xl opacity-80" />
                    <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-sm opacity-90">Active Users</p>
                  <h3 className="text-2xl font-bold mt-2">
                    {dashboardData.mlmHierarchy.stats?.activeUsers || 0}
                  </h3>
                </div>

                <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-xl p-6 text-white shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <FaTree className="text-2xl opacity-80" />
                    <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">
                      DEPTH
                    </span>
                  </div>
                  <p className="text-sm opacity-90">Max Network Depth</p>
                  <h3 className="text-2xl font-bold mt-2">
                    {dashboardData.mlmHierarchy.stats?.maxDepth || 0}
                  </h3>
                </div>

                <div className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-xl p-6 text-white shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <FaCrown className="text-2xl opacity-80" />
                    <span className="text-xs font-semibold bg-white/20 px-2 py-1 rounded-full">
                      ROOTS
                    </span>
                  </div>
                  <p className="text-sm opacity-90">Root Users</p>
                  <h3 className="text-2xl font-bold mt-2">
                    {dashboardData.mlmHierarchy.stats?.rootUsers || 0}
                  </h3>
                </div>
              </div>

              {/* MLM Network Table */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      MLM Network Hierarchy
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Complete network structure with user details
                    </p>
                  </div>
                  <button
                    onClick={showSimpleMLMTree}
                    className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-300 flex items-center gap-2"
                  >
                    <FaEye />
                    View Tree
                  </button>
                </div>

                {prepareMLMTableData().length > 0 ? (
                  <div className="space-y-4">
                    {prepareMLMTableData().map((user, index) => (
                      <div
                        key={user.id}
                        className={`p-4 rounded-lg border ${
                          user.type === "root"
                            ? "bg-gradient-to-r from-blue-50 to-blue-100/50 dark:from-blue-900/20 dark:to-blue-800/10 border-blue-200 dark:border-blue-800"
                            : "bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700"
                        } hover:shadow-md transition-all duration-300`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div
                              className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${
                                user.type === "root"
                                  ? "bg-gradient-to-br from-blue-600 to-blue-700"
                                  : "bg-gradient-to-br from-emerald-600 to-emerald-700"
                              }`}
                            >
                              {user.name?.charAt(0) || "U"}
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {user.name}
                                {user.type === "root" && (
                                  <span className="ml-2 text-xs bg-gradient-to-r from-amber-500 to-amber-600 text-white px-2 py-0.5 rounded-full">
                                    ROOT
                                  </span>
                                )}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {user.email}
                              </p>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  Ref: {user.referralCode}
                                </span>
                                <span
                                  className={`text-xs px-2 py-0.5 rounded-full ${
                                    user.isActive
                                      ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300"
                                      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                                  }`}
                                >
                                  {user.isActive ? "Active" : "Inactive"}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-6">
                            <div className="text-center">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                                  user.childCount > 0
                                    ? "bg-gradient-to-br from-purple-600 to-purple-700"
                                    : "bg-gradient-to-br from-gray-500 to-gray-600"
                                }`}
                              >
                                {user.childCount}
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Children
                              </p>
                            </div>
                            <div className="text-center">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${
                                  user.level === 0
                                    ? "bg-gradient-to-br from-amber-600 to-amber-700"
                                    : "bg-gradient-to-br from-purple-600 to-purple-700"
                                }`}
                              >
                                L{user.level}
                              </div>
                              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Level
                              </p>
                            </div>
                          </div>
                        </div>
                        {user.childCount > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Network Members: {user.childUsers}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FaNetworkWired className="text-3xl text-gray-400 mx-auto mb-3 opacity-50" />
                    <p className="text-gray-500 dark:text-gray-400">
                      No MLM network data available
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Last Updated: {new Date().toLocaleString()}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                {Object.values(apiStatus).filter((s) => s.success).length}/
                {Object.keys(apiStatus).length} APIs connected
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FaShieldAlt className="text-blue-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Secure Connection
                </span>
              </div>
              <div className="flex items-center gap-2">
                <FaServer className="text-emerald-500" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  API Status: Live
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

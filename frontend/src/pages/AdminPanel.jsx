import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/apiClient";
import { toast } from "react-toastify";

const AdminPanel = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [chats, setChats] = useState([]);                     // ← ADD
  const [selectedChat, setSelectedChat] = useState(null);     // ← ADD
  const [chatMessages, setChatMessages] = useState([]);       // ← ADD
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === "dashboard") fetchStats();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "products") fetchProducts();
    if (activeTab === "orders") fetchOrders();
    if (activeTab === "chats") fetchChats();                  // ← ADD
  }, [activeTab]);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/admin/stats");
      setStats(res.data);
    } catch (error) {
      toast.error("Failed to load stats");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/admin/users");
      setUsers(res.data.data);
    } catch (error) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/admin/products");
      setProducts(res.data.data);
    } catch (error) {
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/admin/orders");
      setOrders(res.data.data);
    } catch (error) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  // ← ADD
  const fetchChats = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get("/admin/chats");
      setChats(res.data.data);
    } catch (error) {
      toast.error("Failed to load chats");
    } finally {
      setLoading(false);
    }
  };

  // ← ADD
  const fetchChatMessages = async (chatId) => {
    try {
      const res = await apiClient.get(`/admin/chats/${chatId}`);
      setChatMessages(res.data.data);
    } catch (error) {
      toast.error("Failed to load messages");
    }
  };
  const handleVerifyUser = async (userId) => {
  try {
    const res = await apiClient.post(`/auth/admin/verify-user/${userId}`);

    toast.success(res.data.message || "User verified successfully");

    setUsers((prev) =>
      prev.map((user) =>
        user._id === userId
          ? { ...user, isVerified: true }
          : user
      )
    );
  } catch (error) {
    toast.error(
      error.response?.data?.message || "Failed to verify user"
    );
  }
};

  const handleDeleteUser = async (userId) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await apiClient.delete(`/admin/users/${userId}`);
      toast.success("User deleted!");
      setUsers(users.filter((u) => u._id !== userId));
    } catch (error) {
      toast.error("Failed to delete user");
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await apiClient.delete(`/admin/products/${productId}`);
      toast.success("Product deleted!");
      setProducts(products.filter((p) => p._id !== productId));
    } catch (error) {
      toast.error("Failed to delete product");
    }
  };

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { id: "users", label: "Users", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" },
    { id: "products", label: "Products", icon: "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" },
    { id: "orders", label: "Orders", icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
    { id: "chats", label: "Chats", icon: "M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" }, // ← ADD
  ];

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--mui-palette-background-default)" }}>

      {/* Sidebar */}
      <div className="w-64 min-h-screen border-r p-6 flex flex-col gap-2"
        style={{ backgroundColor: "var(--mui-palette-background-paper)", borderColor: "var(--mui-palette-divider)" }}>
        <h2 className="text-xs font-black uppercase tracking-widest text-blue-600 mb-6">
          Admin Panel
        </h2>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all text-left cursor-pointer border-0 outline-none ${
              activeTab === tab.id
                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20"
                : "bg-transparent hover:bg-blue-500/10 text-gray-500"
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon} />
            </svg>
            {tab.label}
          </button>
        ))}

        <button
          onClick={() => navigate("/")}
          className="mt-auto flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-gray-400 hover:text-blue-600 hover:bg-blue-500/10 transition-all cursor-pointer border-0 outline-none bg-transparent"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Site
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto">

        {loading && (
          <div className="flex items-center justify-center h-64">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Dashboard Tab */}
        {!loading && activeTab === "dashboard" && stats && (
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-8"
              style={{ color: "var(--mui-palette-text-primary)" }}>
              Dashboard
            </h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: "College Users", value: stats.totalUsers, color: "bg-blue-500/10 text-blue-600" },
                { label: "College Products", value: stats.totalProducts, color: "bg-green-500/10 text-green-600" },
                { label: "College Orders", value: stats.totalOrders, color: "bg-purple-500/10 text-purple-600" },
                { label: "Total Colleges", value: stats.totalColleges, color: "bg-orange-500/10 text-orange-600" },
              ].map((stat) => (
                <div key={stat.label} className="p-6 rounded-2xl border"
                  style={{ backgroundColor: "var(--mui-palette-background-paper)", borderColor: "var(--mui-palette-divider)" }}>
                  <p className="text-xs font-black uppercase tracking-widest opacity-50 mb-2"
                    style={{ color: "var(--mui-palette-text-secondary)" }}>
                    {stat.label}
                  </p>
                  <p className={`text-4xl font-black ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Users Tab */}
      {/* Users Tab */}
{!loading && activeTab === "users" && (
  <div>
    <h1
      className="text-2xl font-black uppercase tracking-tight mb-8"
      style={{ color: "var(--mui-palette-text-primary)" }}
    >
      Users ({users.length})
    </h1>

    <div
      className="rounded-2xl border overflow-hidden"
      style={{ borderColor: "var(--mui-palette-divider)" }}
    >
      <table className="w-full">
        <thead>
          <tr
            style={{
              backgroundColor: "var(--mui-palette-background-paper)",
            }}
          >
            {[
              "Name",
              "Email",
              "College",
              "Status",
              "Joined",
              "Action",
            ].map((h) => (
              <th
                key={h}
                className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-50"
                style={{ color: "var(--mui-palette-text-secondary)" }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {users.map((u) => (
            <tr
              key={u._id}
              className="border-t transition-colors hover:bg-blue-500/5"
              style={{ borderColor: "var(--mui-palette-divider)" }}
            >
              <td
                className="px-6 py-4 text-sm font-black uppercase"
                style={{ color: "var(--mui-palette-text-primary)" }}
              >
                {u.userName}
              </td>

              <td
                className="px-6 py-4 text-xs opacity-60"
                style={{ color: "var(--mui-palette-text-secondary)" }}
              >
                {u.email}
              </td>

              <td
                className="px-6 py-4 text-xs opacity-60"
                style={{ color: "var(--mui-palette-text-secondary)" }}
              >
                {u.college?.collegeName || "—"}
              </td>

              {/* Verification Status */}
              <td className="px-6 py-4">
                <span
                  className={`px-2 py-1 rounded-full text-[9px] font-black uppercase ${
                    u.isVerified
                      ? "bg-green-500/10 text-green-600"
                      : "bg-yellow-500/10 text-yellow-600"
                  }`}
                >
                  {u.isVerified ? "Verified" : "Pending"}
                </span>
              </td>

              <td
                className="px-6 py-4 text-xs opacity-60"
                style={{ color: "var(--mui-palette-text-secondary)" }}
              >
                {new Date(u.createdAt).toLocaleDateString()}
              </td>

              <td className="px-6 py-4">
                <div className="flex gap-2">
                  
                  {!u.isVerified && (
                    <button
                      onClick={() => handleVerifyUser(u._id)}
                      className="px-3 py-1.5 bg-green-500/10 text-green-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all cursor-pointer border-0 outline-none"
                    >
                      Verify
                    </button>
                  )}

                  <button
                    onClick={() => handleDeleteUser(u._id)}
                    className="px-3 py-1.5 bg-red-500/10 text-red-500 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all cursor-pointer border-0 outline-none"
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {users.length === 0 && (
        <div
          className="p-12 text-center text-xs font-black uppercase opacity-30"
          style={{ color: "var(--mui-palette-text-secondary)" }}
        >
          No users found
        </div>
      )}
    </div>
  </div>
)}

        {/* Products Tab */}
        {!loading && activeTab === "products" && (
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-8"
              style={{ color: "var(--mui-palette-text-primary)" }}>
              Products ({products.length})
            </h1>
            <div className="rounded-2xl border overflow-hidden"
              style={{ borderColor: "var(--mui-palette-divider)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: "var(--mui-palette-background-paper)" }}>
                    {["Image", "Title", "Price", "Seller", "College", "Stock", "Action"].map((h) => (
                      <th key={h} className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-50"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id} className="border-t transition-colors hover:bg-blue-500/5"
                      style={{ borderColor: "var(--mui-palette-divider)" }}>
                      <td className="px-6 py-4">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-blue-500/10">
                          <img src={p.images?.[0]?.url || ""} alt="" className="w-full h-full object-cover" />
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-black uppercase"
                        style={{ color: "var(--mui-palette-text-primary)" }}>
                        {p.title}
                      </td>
                      <td className="px-6 py-4 text-xs font-black text-blue-600">
                        ₹{p.price?.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-xs opacity-60"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        {p.seller?.userName || "—"}
                      </td>
                      <td className="px-6 py-4 text-xs opacity-60"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        {p.college?.collegeName || "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-[9px] font-black uppercase ${
                          p.inStock ? "bg-green-500/10 text-green-600" : "bg-red-500/10 text-red-500"
                        }`}>
                          {p.inStock ? "In Stock" : "Sold Out"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleDeleteProduct(p._id)}
                          className="px-3 py-1.5 bg-red-500/10 text-red-500 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-red-500 hover:text-white transition-all cursor-pointer border-0 outline-none"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {products.length === 0 && (
                <div className="p-12 text-center text-xs font-black uppercase opacity-30"
                  style={{ color: "var(--mui-palette-text-secondary)" }}>
                  No products found
                </div>
              )}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {!loading && activeTab === "orders" && (
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-8"
              style={{ color: "var(--mui-palette-text-primary)" }}>
              Orders ({orders.length})
            </h1>
            <div className="rounded-2xl border overflow-hidden"
              style={{ borderColor: "var(--mui-palette-divider)" }}>
              <table className="w-full">
                <thead>
                  <tr style={{ backgroundColor: "var(--mui-palette-background-paper)" }}>
                    {["Product", "Buyer", "Seller", "Qty", "Total", "Date"].map((h) => (
                      <th key={h} className="px-6 py-4 text-left text-[10px] font-black uppercase tracking-widest opacity-50"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id} className="border-t transition-colors hover:bg-blue-500/5"
                      style={{ borderColor: "var(--mui-palette-divider)" }}>
                      <td className="px-6 py-4 text-sm font-black uppercase"
                        style={{ color: "var(--mui-palette-text-primary)" }}>
                        {o.productId?.title || "—"}
                      </td>
                      <td className="px-6 py-4 text-xs opacity-60"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        {o.buyerId?.userName || "—"}
                      </td>
                      <td className="px-6 py-4 text-xs opacity-60"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        {o.sellerId?.userName || "—"}
                      </td>
                      <td className="px-6 py-4 text-xs font-black"
                        style={{ color: "var(--mui-palette-text-primary)" }}>
                        {o.quantity}
                      </td>
                      <td className="px-6 py-4 text-xs font-black text-green-600">
                        ₹{((o.productId?.price || 0) * o.quantity).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-xs opacity-60"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        {new Date(o.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {orders.length === 0 && (
                <div className="p-12 text-center text-xs font-black uppercase opacity-30"
                  style={{ color: "var(--mui-palette-text-secondary)" }}>
                  No orders found
                </div>
              )}
            </div>
          </div>
        )}

        {/* Chats Tab */}
        {!loading && activeTab === "chats" && (
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight mb-8"
              style={{ color: "var(--mui-palette-text-primary)" }}>
              Chats ({chats.length})
            </h1>
            <div className="flex gap-6 h-[600px]">

              {/* Chat List */}
              <div className="w-1/3 rounded-2xl border overflow-y-auto"
                style={{ borderColor: "var(--mui-palette-divider)", backgroundColor: "var(--mui-palette-background-paper)" }}>
                {chats.map((chat) => (
                  <div
                    key={chat._id}
                    onClick={() => {
                      setSelectedChat(chat);
                      fetchChatMessages(chat._id);
                    }}
                    className={`p-4 border-b cursor-pointer transition-all hover:bg-blue-500/5 ${
                      selectedChat?._id === chat._id
                        ? "bg-blue-500/10 border-l-4 border-l-blue-600"
                        : ""
                    }`}
                    style={{ borderColor: "var(--mui-palette-divider)" }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-xs uppercase flex-shrink-0">
                        {chat.participants?.[0]?.userName?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black uppercase truncate"
                          style={{ color: "var(--mui-palette-text-primary)" }}>
                          {chat.participants?.map((p) => p.userName).join(" & ")}
                        </p>
                        <p className="text-[10px] opacity-50 truncate"
                          style={{ color: "var(--mui-palette-text-secondary)" }}>
                          {chat.productId?.title || "General chat"}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {chats.length === 0 && (
                  <div className="p-12 text-center text-xs font-black uppercase opacity-30"
                    style={{ color: "var(--mui-palette-text-secondary)" }}>
                    No chats found
                  </div>
                )}
              </div>

              {/* Messages Panel */}
              <div className="flex-1 rounded-2xl border flex flex-col overflow-hidden"
                style={{ borderColor: "var(--mui-palette-divider)", backgroundColor: "var(--mui-palette-background-paper)" }}>
                {selectedChat ? (
                  <>
                    {/* Header */}
                    <div className="p-4 border-b flex-shrink-0"
                      style={{ borderColor: "var(--mui-palette-divider)" }}>
                      <p className="text-xs font-black uppercase"
                        style={{ color: "var(--mui-palette-text-primary)" }}>
                        {selectedChat.participants?.map((p) => p.userName).join(" & ")}
                      </p>
                      <p className="text-[10px] opacity-50 mt-0.5"
                        style={{ color: "var(--mui-palette-text-secondary)" }}>
                        Product: {selectedChat.productId?.title || "—"}
                      </p>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {chatMessages.map((msg) => (
                        <div key={msg._id} className="flex flex-col gap-1">
                          <span className="text-[9px] font-black uppercase opacity-40 px-1"
                            style={{ color: "var(--mui-palette-text-secondary)" }}>
                            {msg.sender?.userName}
                          </span>
                          <div className="px-4 py-2.5 rounded-2xl text-xs font-medium max-w-[70%] border"
                            style={{
                              backgroundColor: "var(--mui-palette-background-default)",
                              borderColor: "var(--mui-palette-divider)",
                              color: "var(--mui-palette-text-primary)",
                            }}>
                            {msg.text || (msg.messageType === "product" ? "📦 Product shared" : "—")}
                          </div>
                          <span className="text-[9px] opacity-30 px-1"
                            style={{ color: "var(--mui-palette-text-secondary)" }}>
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      ))}
                      {chatMessages.length === 0 && (
                        <div className="flex items-center justify-center h-full text-xs font-black uppercase opacity-30"
                          style={{ color: "var(--mui-palette-text-secondary)" }}>
                          No messages yet
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-xs font-black uppercase opacity-30"
                    style={{ color: "var(--mui-palette-text-secondary)" }}>
                    Select a chat to view messages
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPanel;
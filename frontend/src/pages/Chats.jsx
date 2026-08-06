import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";
import apiClient from "../api/apiClient";
import ChatSidebar from "../components/chat/ChatSidebar";
import ChatWindow from "../components/chat/ChatWindow";
import MessageInput from "../components/chat/MessageInput";
import { toast } from "react-toastify";

const socket = io(import.meta.env.VITE_SOCKET_URL || "http://localhost:5000", {
  withCredentials: true,
  autoConnect: false,
});

const Chats = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const sellerId = searchParams.get("sellerId");
  const productId = searchParams.get("productId");

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isInitiating, setIsInitiating] = useState(false);
  const [activeTab, setActiveTab] = useState("orders");

  // ← ADD THIS: ref to always hold latest activeChat without stale closure
  const activeChatRef = useRef(null);

  // ← ADD THIS: keep ref in sync whenever activeChat changes
  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  const fetchChats = useCallback(async () => {
    try {
      const response = await apiClient.get("/chat/all");
      setChats(response.data);
      return response.data;
    } catch (error) {
      console.error("Error fetching chats:", error);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const handleInitiateChat = useCallback(async (receiverId, pId) => {
    if (isInitiating) return;
    setIsInitiating(true);
    try {
      const response = await apiClient.post("/chat/create", {
        receiverId,
        productId: pId,
      });
      const newChat = response.data;

      if (newChat.productId?.seller === user?._id) {
        setActiveTab("sales");
      } else {
        setActiveTab("orders");
      }

      setChats((prev) => {
        const filtered = prev.filter(
          (c) => c._id.toString() !== newChat._id.toString()
        );
        return [newChat, ...filtered];
      });

      setActiveChat(newChat);
    } catch (error) {
      console.error("Initiate chat error:", error);
    } finally {
      setIsInitiating(false);
    }
  }, [isInitiating, user]);

  const fetchMessages = async (chatId) => {
    try {
      const response = await apiClient.get(`/chat/messages/${chatId}`);
      setMessages(response.data);
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  useEffect(() => {
    if (user) {
      socket.connect();
      fetchChats();
    }
    return () => {
      socket.disconnect();
    };
  }, [user, fetchChats]);

  const initiatedRef = useRef(null);

  useEffect(() => {
    if (user && sellerId && !loading) {
      const initKey = `${sellerId}-${productId}`;
      if (initiatedRef.current === initKey) return;
      handleInitiateChat(sellerId, productId);
      initiatedRef.current = initKey;
    }
  }, [user, sellerId, productId, loading, handleInitiateChat]);

  useEffect(() => {
    setActiveChat(null);
    setMessages([]);
  }, [activeTab]);

  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat._id);
      socket.emit("join_chat", activeChat._id);
    }
  }, [activeChat]);

  // ← CHANGE THIS entire useEffect — remove activeChat from deps, use ref instead
useEffect(() => {
  const handleMessage = (message) => {
    console.log("📩 Received message:", message);

    const msgChatId = message.chatId?.toString() || message.chatId;
    const currentChat = activeChatRef.current;

    console.log("Current Chat:", currentChat?._id);
    console.log("Message Chat:", msgChatId);

    if (
      currentChat &&
      currentChat._id.toString() === msgChatId
    ) {
      console.log("✅ Adding message to current chat");
      setMessages((prev) => [...prev, message]);
    }

    setChats((prev) => {
      const chatIndex = prev.findIndex(
        (c) => c._id.toString() === msgChatId
      );

      if (chatIndex !== -1) {
        return prev
          .map((c) =>
            c._id.toString() === msgChatId
              ? {
                  ...c,
                  lastMessage: message,
                  updatedAt: new Date(),
                }
              : c
          )
          .sort(
            (a, b) =>
              new Date(b.updatedAt) -
              new Date(a.updatedAt)
          );
      }

      fetchChats();
      return prev;
    });
  };

  socket.on("receive_message", handleMessage);

  return () => {
    socket.off("receive_message", handleMessage);
  };
}, [fetchChats]);
  const handleSendMessage = (text) => {
    if (!activeChat || !user) return;
    socket.emit("send_message", {
      chatId: activeChat._id,
      sender: user._id,
      text,
    });
  };

  const updateActiveChat = (updatedChat) => {
    setActiveChat(updatedChat);
    setChats((prev) =>
      prev.map((c) =>
        c._id.toString() === updatedChat._id.toString() ? updatedChat : c
      )
    );
  };

  if (loading) {
    return (
      <div
        className="flex items-center justify-center h-screen"
        style={{ backgroundColor: "var(--mui-palette-background-default)" }}
      >
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const otherParticipant = activeChat?.participants.find(
    (p) => p._id?.toString() !== user?._id?.toString()
  );

  const conversationMap = new Map();
  chats.forEach((chat) => {
    const otherP = chat.participants.find(
      (p) => p._id?.toString() !== user?._id?.toString()
    );
    if (!otherP) return;
    const key = otherP._id?.toString();
    const existing = conversationMap.get(key);
    if (!existing || new Date(chat.updatedAt) > new Date(existing.updatedAt)) {
      conversationMap.set(key, chat);
    }
  });

  const uniqueChats = Array.from(conversationMap.values());

  const filteredByTab = uniqueChats.filter((chat) => {
    const isSeller =
      chat.productId?.seller?.toString() === user?._id?.toString();
    if (activeTab === "sales") return isSeller;
    return !isSeller;
  });

  return (
    <div
      className="h-[calc(100vh-64px)] flex overflow-hidden"
      style={{ backgroundColor: "var(--mui-palette-background-default)" }}
    >
      <ChatSidebar
        chats={filteredByTab}
        activeChat={activeChat}
        onSelectChat={setActiveChat}
        currentUser={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <ChatWindow
  messages={messages}
  currentUser={user}
  otherParticipant={otherParticipant}
  activeChat={activeChat}
  updateActiveChat={updateActiveChat}
  socket={socket}
  onSendMessage={handleSendMessage}
/>
        {/* {activeChat && <MessageInput onSendMessage={handleSendMessage} />} */}
      </div>
    </div>
  );
};

export default Chats;
import { Auth } from "../models/auth.schema.js";
import { Product } from "../models/product.schema.js";
import { Order } from "../models/order.schema.js";
import { College } from "../models/college.schema.js";
import { Chat } from "../models/chat.schema.js";
import { Message } from "../models/message.schema.js";

// Dashboard stats — sirf apne college de
export const getDashboardStats = async (req, res) => {
  try {
    const adminCollegeId = req.user.college;

    const [totalUsers, totalProducts, totalOrders, totalColleges] = await Promise.all([
      Auth.countDocuments({ role: "user", college: adminCollegeId }),
      Product.countDocuments({ college: adminCollegeId }),
      Order.countDocuments(),
      College.countDocuments(),
    ]);

    res.json({ totalUsers, totalProducts, totalOrders, totalColleges });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Sirf apne college de users
export const getAllUsers = async (req, res) => {
  try {
    const adminCollegeId = req.user.college;

    const users = await Auth.find({ 
      role: "user", 
      college: adminCollegeId  // ← sirf apne college de
    })
      .populate("college", "collegeName")
      .select("-password")
      .sort({ createdAt: -1 });

    res.json({ data: users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// User delete
export const deleteUser = async (req, res) => {
  try {
    await Auth.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Sirf apne college de products
export const getAllProducts = async (req, res) => {
  try {
    const adminCollegeId = req.user.college;

    const products = await Product.find({ 
      college: adminCollegeId  // ← sirf apne college de
    })
      .populate("seller", "userName email")
      .populate("college", "collegeName")
      .sort({ createdAt: -1 });

    res.json({ data: products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Product delete
export const deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Sirf apne college de orders
export const getAllOrders = async (req, res) => {
  try {
    const adminCollegeId = req.user.college;

    // Pehle apne college de sab users dhundho
    const collegeUsers = await Auth.find({ 
      college: adminCollegeId 
    }).select("_id");
    
    const userIds = collegeUsers.map(u => u._id);

    // Phir unke orders dhundho
    const orders = await Order.find({
      $or: [
        { buyerId: { $in: userIds } }, 
        { sellerId: { $in: userIds } }
      ]
    })
      .populate("productId")
      .populate("buyerId", "userName email")
      .populate("sellerId", "userName email")
      .sort({ createdAt: -1 });

    res.json({ data: orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Sirf apne college de chats
export const getAllChats = async (req, res) => {
  try {
    const adminCollegeId = req.user.college;

    // Apne college de sab users
    const collegeUsers = await Auth.find({ 
      college: adminCollegeId 
    }).select("_id");
    
    const userIds = collegeUsers.map(u => u._id);

    // Unke chats
    const chats = await Chat.find({
      participants: { $in: userIds }
    })
      .populate("participants", "userName email")
      .populate("productId", "title price images")
      .populate("lastMessage")
      .sort({ updatedAt: -1 });

    res.json({ data: chats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Specific chat de messages
export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const messages = await Message.find({ chatId })
      .populate("sender", "userName email")
      .sort({ createdAt: 1 });

    res.json({ data: messages });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
import { Message } from "../models/message.schema.js";
import { Chat } from "../models/chat.schema.js";

export const setupSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("🟢 User connected:", socket.id);

    socket.on("join_chat", (chatId) => {
      socket.join(chatId);
      console.log("👥 Joined chat:", chatId);
    });

    socket.on("send_message", async (data) => {
      console.log("📤 send_message received:", data);

      const {
        chatId,
        sender,
        text,
        messageType,
        imageUrl,
        caption,
      } = data;

      try {
        const newMessage = new Message({
          chatId,
          sender,
          text: text || "",
          messageType: messageType || "text",
          imageUrl: imageUrl || "",
          caption: caption || "",
          read: false,
        });

        await newMessage.save();

        await Chat.findByIdAndUpdate(chatId, {
          lastMessage: newMessage._id,
          updatedAt: new Date(),
        });

        const populatedMessage = await Message.findById(
          newMessage._id
        )
          .populate("sender", "userName")
          .populate("productId");

        console.log("✅ Saved message:", populatedMessage);

        io.to(chatId).emit(
          "receive_message",
          populatedMessage
        );

        console.log("📨 Emitted receive_message");
      } catch (error) {
        console.error(
          "❌ Error sending message:",
          error
        );
      }
    });

    socket.on("disconnect", () => {
      console.log("🔴 User disconnected");
    });
  });
};
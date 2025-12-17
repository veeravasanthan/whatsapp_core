package com.whatsapp.core.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.whatsapp.core.model.Message;
import com.whatsapp.core.model.MessageStatus;
import com.whatsapp.core.model.User;
import com.whatsapp.core.repository.MessageRepository;

@Service
public class ChatService {
    
    @Autowired
    private MessageRepository messageRepository;
    
    @Autowired
    private AuthService authService;
    
    public Message sendMessage(String senderId, String receiverId, String content) throws Exception {
        // Validate users exist
        var senderOptional = authService.getUserById(senderId);
        var receiverOptional = authService.getUserById(receiverId);
        
        if (senderOptional.isEmpty()) {
            throw new Exception("Sender not found");
        }
        if (receiverOptional.isEmpty()) {
            throw new Exception("Receiver not found");
        }
        
        // Create and save message
        Message message = new Message(senderId, receiverId, content);
        message.setStatus(MessageStatus.SENT);
        message.setTimestamp(LocalDateTime.now());
        
        return messageRepository.save(message);
    }
    
    public List<Map<String, Object>> getChatHistory(String user1Id, String user2Id) throws Exception {
        // Validate users exist
        var user1Optional = authService.getUserById(user1Id);
        var user2Optional = authService.getUserById(user2Id);
        
        if (user1Optional.isEmpty()) {
            throw new Exception("User1 not found");
        }
        if (user2Optional.isEmpty()) {
            throw new Exception("User2 not found");
        }
        
        User user1 = user1Optional.get();
        User user2 = user2Optional.get();
        
        // Get messages between users
        List<Message> messages = messageRepository.findChatBetweenUsers(user1Id, user2Id);
        
        // Convert to Map with sender names
        List<Map<String, Object>> chatResponses = new ArrayList<>();
        for (Message message : messages) {
            Map<String, Object> response = new HashMap<>();
            response.put("messageId", message.getId());
            response.put("senderId", message.getSenderId());
            response.put("receiverId", message.getReceiverId());
            response.put("content", message.getContent());
            response.put("timestamp", message.getTimestamp());
            response.put("status", message.getStatus());
            
            // Add sender name
            String senderName = message.getSenderId().equals(user1Id) ? 
                user1.getUsername() : user2.getUsername();
            response.put("senderName", senderName);
            
            chatResponses.add(response);
        }
        
        return chatResponses;
    }
    
    public void updateMessageStatus(String messageId, String status) {
        messageRepository.findById(messageId).ifPresent(message -> {
            message.setStatus(MessageStatus.valueOf(status));
            messageRepository.save(message);
        });
    }
}
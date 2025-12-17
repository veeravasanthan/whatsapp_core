package com.whatsapp.core.controller;

import com.whatsapp.core.model.Message;
import com.whatsapp.core.service.ChatService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/chat")
@CrossOrigin(origins = "*")
public class ChatController {
    
    @Autowired
    private ChatService chatService;
    
    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@RequestBody Map<String, String> request) {
        try {
            String senderId = request.get("senderId");
            String receiverId = request.get("receiverId");
            String content = request.get("content");
            
            if (senderId == null || receiverId == null || content == null) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "senderId, receiverId, and content are required"));
            }
            
            Message message = chatService.sendMessage(senderId, receiverId, content);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @GetMapping("/messages")
    public ResponseEntity<?> getMessages(
            @RequestParam String user1Id,
            @RequestParam String user2Id) {
        try {
            List<?> messages = chatService.getChatHistory(user1Id, user2Id);
            return ResponseEntity.ok(messages);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
    
    @PutMapping("/message/{messageId}/status")
    public ResponseEntity<?> updateMessageStatus(
            @PathVariable String messageId,
            @RequestParam String status) {
        try {
            chatService.updateMessageStatus(messageId, status);
            return ResponseEntity.ok(Map.of("message", "Status updated successfully"));
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
        }
    }
}
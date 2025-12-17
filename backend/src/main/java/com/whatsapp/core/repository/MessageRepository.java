package com.whatsapp.core.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import com.whatsapp.core.model.Message;

public interface MessageRepository extends MongoRepository<Message, String> {
    
    @Query("{ $or: [ " +
           "{ 'senderId': ?0, 'receiverId': ?1 }, " +
           "{ 'senderId': ?1, 'receiverId': ?0 } " +
           "] }")
    List<Message> findChatBetweenUsers(String user1Id, String user2Id);
    
    List<Message> findBySenderIdAndReceiverId(String senderId, String receiverId);
}
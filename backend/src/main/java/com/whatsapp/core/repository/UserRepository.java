package com.whatsapp.core.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.whatsapp.core.model.User;

public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    Optional<User> findByUsernameAndPassword(String username, String password);
}
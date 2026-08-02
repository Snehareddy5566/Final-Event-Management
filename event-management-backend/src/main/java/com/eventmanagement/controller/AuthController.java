package com.eventmanagement.controller;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.eventmanagement.entity.User;
import com.eventmanagement.repository.UserRepository;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/signup")
    public String signup(@RequestBody User user) {
        Optional<User> existingUser = userRepository.findByEmail(user.getEmail());

        if (existingUser.isPresent()) {
            return "Email already registered";
        }

        user.setRole("USER");
        userRepository.save(user);

        return "User registered successfully";
    }

    @PostMapping("/login")
    public Object login(@RequestBody User loginUser) {
        Optional<User> existingUser = userRepository.findByEmail(loginUser.getEmail());

        if (existingUser.isPresent()) {
            User user = existingUser.get();

            if (user.getPassword().equals(loginUser.getPassword())) {
                return user;
            }
        }

        return "Invalid email or password";
    }
}
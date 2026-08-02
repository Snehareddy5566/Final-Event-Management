package com.eventmanagement.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.eventmanagement.entity.User;
import com.eventmanagement.repository.UserRepository;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @PostMapping("/managers")
    public String createManager(@RequestBody User manager) {
        if (userRepository.findByEmail(manager.getEmail()).isPresent()) {
            return "Manager email already exists";
        }

        manager.setRole("MANAGER");
        userRepository.save(manager);

        return "Manager created successfully";
    }

    @GetMapping("/managers")
    public List<User> getManagers() {
        return userRepository.findAll()
                .stream()
                .filter(user -> user.getRole().equals("MANAGER"))
                .toList();
    }

    @DeleteMapping("/managers/{id}")
    public String deleteManager(@PathVariable Long id) {
        User manager = userRepository.findById(id).orElseThrow();

        if (!manager.getRole().equals("MANAGER")) {
            return "Only manager accounts can be deleted";
        }

        userRepository.deleteById(id);

        return "Manager deleted successfully";
    }
}
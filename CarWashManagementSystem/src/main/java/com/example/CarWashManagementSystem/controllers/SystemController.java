package com.example.CarWashManagementSystem.controllers;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/cwms")

public class SystemController {

    // =====================================================
    // API TEST
    // =====================================================

    @GetMapping()
    public ResponseEntity<?> home() {

        Map<String, String> response =
                new HashMap<>();

        response.put(
                "message",
                "Car Wash Management System API is running"
        );

        return ResponseEntity.ok(response);
    }


    // =====================================================
    // LOGOUT
    // =====================================================

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {

        return ResponseEntity.ok(
                Map.of(
                        "message",
                        "Logout successful"
                )
        );
    }
}
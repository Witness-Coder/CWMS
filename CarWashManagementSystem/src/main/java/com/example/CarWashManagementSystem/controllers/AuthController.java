package com.example.CarWashManagementSystem.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.example.CarWashManagementSystem.dto.LoginRequest;
import com.example.CarWashManagementSystem.dto.LoginResponse;
import com.example.CarWashManagementSystem.services.AuthService;

@RestController
@RequestMapping("/cwms/auth")
@CrossOrigin(origins = {
	   
	    "http://localhost:5173"
	})
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @RequestBody LoginRequest request) {
System.out.println("LOGIN ENDPOINT");
        LoginResponse response =
                authService.login(request);

        return ResponseEntity.ok(response);
    }
}
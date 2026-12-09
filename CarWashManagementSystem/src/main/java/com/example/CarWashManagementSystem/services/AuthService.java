package com.example.CarWashManagementSystem.services;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import com.example.CarWashManagementSystem.dto.LoginRequest;
import com.example.CarWashManagementSystem.dto.LoginResponse;
import com.example.CarWashManagementSystem.entities.User;
import com.example.CarWashManagementSystem.repositories.UserRepository;
import com.example.CarWashManagementSystem.security.JwtService;

@Service
public class AuthService {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;


    public LoginResponse login(LoginRequest request) {

        System.out.println("WE are fine UP TO HERE");

        Authentication authentication;

        try {

            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );

            System.out.println("STILL FINE");
            System.out.println("AUTHENTICATION SUCCESSFUL");

        } catch (Exception e) {

            System.out.println("========== LOGIN ERROR ==========");
            System.out.println("Exception: " + e.getClass().getName());
            System.out.println("Message: " + e.getMessage());
            e.printStackTrace();
            System.out.println("=================================");

            throw e;
        }

        UserDetails userDetails =
                (UserDetails) authentication.getPrincipal();

        String token = jwtService.generateToken(userDetails);

        User user = userRepository
                .findByEmail(userDetails.getUsername())
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        return new LoginResponse(
                token,
                user.getEmail(),
                user.getRole()
        );
    }
}
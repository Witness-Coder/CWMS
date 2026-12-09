package com.example.CarWashManagementSystem.ServiceImple;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.CarWashManagementSystem.dto.UserDto;
import com.example.CarWashManagementSystem.entities.Role;
import com.example.CarWashManagementSystem.entities.User;
import com.example.CarWashManagementSystem.repositories.UserRepository;
import com.example.CarWashManagementSystem.services.ManagerService;

@Service
public class ManagerServiceImple implements ManagerService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;


    @Override
    public void changePassword(
            Long id,
            String oldPassword,
            String newPassword) {

        User manager = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Manager not found"));

        if (manager.getRole() != Role.MANAGER) {
            throw new RuntimeException(
                    "User is not a Manager");
        }

        if (!passwordEncoder.matches(
                oldPassword,
                manager.getPassword())) {

            throw new RuntimeException(
                    "Current Password is incorrect");
        }

        manager.setPassword(
                passwordEncoder.encode(newPassword));

        userRepository.save(manager);
    }


    @Override
    public void editPersonalInfo(
            Long id,
            UserDto userDto) {

        User manager = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Manager not found"));

        if (manager.getRole() != Role.MANAGER) {
            throw new RuntimeException(
                    "User is not a Manager");
        }

        manager.setName(userDto.getName());
        manager.setEmail(userDto.getEmail());
        manager.setPhone(userDto.getPhone());

        userRepository.save(manager);
    }
}
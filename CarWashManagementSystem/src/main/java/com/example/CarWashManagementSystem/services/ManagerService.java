package com.example.CarWashManagementSystem.services;

import com.example.CarWashManagementSystem.dto.UserDto;

public interface ManagerService {

    void changePassword(
            Long id,
            String oldPassword,
            String newPassword
    );

    void editPersonalInfo(
            Long id,
            UserDto userDto
    );
}
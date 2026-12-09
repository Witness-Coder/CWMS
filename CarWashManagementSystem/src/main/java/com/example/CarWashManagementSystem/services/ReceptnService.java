package com.example.CarWashManagementSystem.services;

import com.example.CarWashManagementSystem.dto.UserDto;

public interface ReceptnService {

    void addReceptionist(UserDto userDto);

    void removeReceptionist(Long id);

    void changePassword(
            Long id,
            String oldPassword,
            String newPassword);

    void editPersonalInfo(
            Long id,
            UserDto userDto);
}
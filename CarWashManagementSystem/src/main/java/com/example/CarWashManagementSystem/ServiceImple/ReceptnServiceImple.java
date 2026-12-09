package com.example.CarWashManagementSystem.ServiceImple;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.CarWashManagementSystem.dto.UserDto;
import com.example.CarWashManagementSystem.entities.Role;
import com.example.CarWashManagementSystem.entities.User;
import com.example.CarWashManagementSystem.repositories.UserRepository;
import com.example.CarWashManagementSystem.services.ReceptnService;

@Service
public class ReceptnServiceImple implements ReceptnService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;


    @Override
    public void addReceptionist(UserDto userDto) {

        if (userRepository.existsByEmail(userDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User rec = new User();

        rec.setName(userDto.getName());
        rec.setEmail(userDto.getEmail());
        rec.setPhone(userDto.getPhone());

        String hashedPwd =
                passwordEncoder.encode(userDto.getPassword());

        rec.setPassword(hashedPwd);

        rec.setRole(Role.RECEPTION);

        userRepository.save(rec);
    }


    @Override
    public void removeReceptionist(Long id) {

        User rec = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Receptionist not found"));

        if (rec.getRole() != Role.RECEPTION) {
            throw new RuntimeException(
                    "User is not a Receptionist");
        }

        userRepository.delete(rec);
    }


    @Override
    public void changePassword(
            Long id,
            String oldPassword,
            String newPassword) {

        User rec = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Receptionist not found"));

        if (rec.getRole() != Role.RECEPTION) {
            throw new RuntimeException(
                    "User is not a Receptionist");
        }

        if (!passwordEncoder.matches(
                oldPassword,
                rec.getPassword())) {

            throw new RuntimeException(
                    "Current Password is incorrect");
        }

        rec.setPassword(
                passwordEncoder.encode(newPassword));

        userRepository.save(rec);
    }


    @Override
    public void editPersonalInfo(
            Long id,
            UserDto userDto) {

        User rec = userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Receptionist not found"));

        if (rec.getRole() != Role.RECEPTION) {
            throw new RuntimeException(
                    "User is not a Receptionist");
        }

        rec.setName(userDto.getName());
        rec.setEmail(userDto.getEmail());
        rec.setPhone(userDto.getPhone());

        userRepository.save(rec);
    }
}
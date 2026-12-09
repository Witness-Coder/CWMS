
package com.example.CarWashManagementSystem.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.example.CarWashManagementSystem.dto.UserDto;
import com.example.CarWashManagementSystem.entities.CarServices;
import com.example.CarWashManagementSystem.entities.Role;
import com.example.CarWashManagementSystem.entities.User;
import com.example.CarWashManagementSystem.repositories.CarServiceRepository;
import com.example.CarWashManagementSystem.repositories.UserRepository;
import com.example.CarWashManagementSystem.services.CarWashRecordService;
import com.example.CarWashManagementSystem.services.ReceptnService;

@RestController
@RequestMapping("/cwms/receptionist")
@CrossOrigin(
        origins = "http://127.0.0.1:5500",
        allowCredentials = "true"
)
public class ReceptionistController {

    @Autowired
    private CarWashRecordService recordService;

    @Autowired
    private CarServiceRepository carServicesRepo;

    @Autowired
    private ReceptnService receptnService;

    @Autowired
    private UserRepository userRepository;


    // =====================================================
    // GET LOGGED IN RECEPTIONIST
    // =====================================================

    private User getLoggedInReceptionist() {

        Authentication authentication =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication();

        if (authentication == null ||
                !authentication.isAuthenticated() ||
                "anonymousUser".equals(authentication.getName())) {

            throw new RuntimeException("User is not authenticated");
        }

        String email = authentication.getName();

        User receptionist =
                userRepository.findByEmail(email)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Receptionist not found"
                                )
                        );

        if (receptionist.getRole() != Role.RECEPTION) {

            throw new RuntimeException(
                    "User is not a Receptionist"
            );
        }

        return receptionist;
    }


    // =====================================================
    // ERROR RESPONSE
    // =====================================================

    private Map<String, Object> createErrorResponse(Exception e) {

        Map<String, Object> error = new HashMap<>();

        error.put(
                "message",
                e.getMessage() != null
                        ? e.getMessage()
                        : "An unexpected error occurred"
        );

        return error;
    }


    // =====================================================
    // DASHBOARD
    // =====================================================

    @GetMapping("/dashboard")
    public ResponseEntity<?> dashboard() {

        try {

            User receptionist = getLoggedInReceptionist();

            List<CarServices> services =
                    carServicesRepo.findByActiveTrue();

            Map<String, Object> receptionistData = new HashMap<>();

            receptionistData.put("id", receptionist.getId());
            receptionistData.put("name", receptionist.getName());
            receptionistData.put("email", receptionist.getEmail());
            receptionistData.put("phone", receptionist.getPhone());
            receptionistData.put("role", receptionist.getRole());

            Map<String, Object> response = new HashMap<>();

            response.put("receptionist", receptionistData);
            response.put("records", recordService.getAllRecords());
            response.put("services", services);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(createErrorResponse(e));
        }
    }


    // =====================================================
    // GET ALL CAR RECORDS
    // =====================================================

    @GetMapping("/carrecords")
    public ResponseEntity<?> cars() {

        try {

            getLoggedInReceptionist();

            Map<String, Object> response = new HashMap<>();

            response.put(
                    "records",
                    recordService.getAllRecords()
            );

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(createErrorResponse(e));
        }
    }


    // =====================================================
    // SETTINGS
    // =====================================================

    @GetMapping("/settings")
    public ResponseEntity<?> settings() {

        try {

            User receptionist = getLoggedInReceptionist();

            Map<String, Object> receptionistData = new HashMap<>();

            receptionistData.put("id", receptionist.getId());
            receptionistData.put("name", receptionist.getName());
            receptionistData.put("email", receptionist.getEmail());
            receptionistData.put("phone", receptionist.getPhone());
            receptionistData.put("role", receptionist.getRole());

            Map<String, Object> response = new HashMap<>();

            response.put("receptionist", receptionistData);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(createErrorResponse(e));
        }
    }


    // =====================================================
    // REGISTER CAR
    // =====================================================

    @PostMapping("/cars")
    public ResponseEntity<?> registerCar(
            @RequestBody Map<String, Object> request) {

        try {

            getLoggedInReceptionist();

            String plateNo =
                    request.get("plateNo").toString();

            String model =
                    request.get("model").toString();

            @SuppressWarnings("unchecked")
            List<Integer> serviceIdsInt =
                    (List<Integer>) request.get("serviceIds");

            List<Long> serviceIds =
                    serviceIdsInt.stream()
                            .map(Long::valueOf)
                            .toList();

            // CHECK SELECTED SERVICES

            if (serviceIds.isEmpty()) {

                throw new RuntimeException(
                        "Please select at least one service"
                );
            }

            // GET SELECTED SERVICES FROM DATABASE

            List<CarServices> selectedServices =
                    carServicesRepo.findAllById(serviceIds);

            // ENSURE ALL SERVICES EXIST

            if (selectedServices.size() != serviceIds.size()) {

                throw new RuntimeException(
                        "One or more selected services do not exist"
                );
            }

            // ENSURE ALL SERVICES ARE ACTIVE

            boolean hasInactiveService =
                    selectedServices.stream()
                            .anyMatch(service -> !service.isActive());

            if (hasInactiveService) {

                throw new RuntimeException(
                        "One or more selected services are inactive. Please select active services only."
                );
            }

            recordService.registerCar(
                    plateNo,
                    model,
                    serviceIds
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(
                            Map.of(
                                    "message",
                                    "Car registered successfully"
                            )
                    );

        } catch (Exception e) {

            e.printStackTrace();

            Map<String, Object> error = new HashMap<>();

            error.put("message", "Failed to register car");

            error.put(
                    "error",
                    e.getMessage() != null
                            ? e.getMessage()
                            : "An unexpected error occurred"
            );

            return ResponseEntity.badRequest().body(error);
        }
    }


    // =====================================================
    // MARK PAYMENT
    // =====================================================

    @PutMapping("/cars/{id}/payment")
    public ResponseEntity<?> payment(
            @PathVariable Long id) {

        try {

            getLoggedInReceptionist();

            recordService.markPaid(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Payment marked as completed"
                    )
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .badRequest()
                    .body(createErrorResponse(e));
        }
    }


    // =====================================================
    // CAR OUT
    // =====================================================

    @PutMapping("/cars/{id}/out")
    public ResponseEntity<?> carOut(
            @PathVariable Long id) {

        try {

            getLoggedInReceptionist();

            recordService.carOut(id);

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Car out recorded successfully"
                    )
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .badRequest()
                    .body(createErrorResponse(e));
        }
    }


    // =====================================================
    // CHANGE PASSWORD
    // =====================================================

    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody Map<String, String> request) {

        try {

            User receptionist = getLoggedInReceptionist();

            String oldPassword = request.get("oldPassword");

            String newPassword = request.get("newPassword");

            receptnService.changePassword(
                    receptionist.getId(),
                    oldPassword,
                    newPassword
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message",
                            "Password changed successfully"
                    )
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .badRequest()
                    .body(createErrorResponse(e));
        }
    }


    // =====================================================
    // EDIT PROFILE
    // =====================================================

    @PutMapping("/profile")
    public ResponseEntity<?> editProfile(
            @RequestBody UserDto dto) {

        try {

            User receptionist = getLoggedInReceptionist();

            receptnService.editPersonalInfo(
                    receptionist.getId(),
                    dto
            );

            User updatedReceptionist =
                    userRepository.findById(receptionist.getId())
                            .orElseThrow(() ->
                                    new RuntimeException(
                                            "Receptionist not found"
                                    )
                            );

            Map<String, Object> receptionistData = new HashMap<>();

            receptionistData.put("id", updatedReceptionist.getId());
            receptionistData.put("name", updatedReceptionist.getName());
            receptionistData.put("email", updatedReceptionist.getEmail());
            receptionistData.put("phone", updatedReceptionist.getPhone());
            receptionistData.put("role", updatedReceptionist.getRole());

            Map<String, Object> response = new HashMap<>();

            response.put(
                    "message",
                    "Personal information updated successfully"
            );

            response.put("receptionist", receptionistData);

            return ResponseEntity.ok(response);

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity
                    .badRequest()
                    .body(createErrorResponse(e));
        }
    }

}

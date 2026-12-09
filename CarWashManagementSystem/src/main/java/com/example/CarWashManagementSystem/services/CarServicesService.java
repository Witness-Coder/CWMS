
package com.example.CarWashManagementSystem.services;

import java.util.List;

import com.example.CarWashManagementSystem.entities.CarServices;

public interface CarServicesService {

    void addService(String serviceName, Double price);

    List<CarServices> getAllServices();

    void updateService(Long id, String serviceName, Double price);

    void removeService(Long id);

    void activateService(Long id);
}

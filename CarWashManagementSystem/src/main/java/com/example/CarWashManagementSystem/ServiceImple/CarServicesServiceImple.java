
package com.example.CarWashManagementSystem.ServiceImple;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.CarWashManagementSystem.entities.CarServices;
import com.example.CarWashManagementSystem.repositories.CarServiceRepository;
import com.example.CarWashManagementSystem.services.CarServicesService;

@Service
public class CarServicesServiceImple implements CarServicesService {

    @Autowired
    private CarServiceRepository carServicesRepo;


    // ADD SERVICE
    @Override
    public void addService(String serviceName, Double price) {

        CarServices service = new CarServices();

        service.setServiceName(serviceName);
        service.setPrice(price);
        service.setActive(true);

        carServicesRepo.save(service);
    }


    // GET ALL SERVICES
    @Override
    public List<CarServices> getAllServices() {

        return carServicesRepo.findAll();
    }


    // UPDATE SERVICE
    @Override
    public void updateService(
            Long id,
            String serviceName,
            Double price) {

        CarServices service = carServicesRepo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Service not found"));

        service.setServiceName(serviceName);
        service.setPrice(price);

        carServicesRepo.save(service);
    }


    // DEACTIVATE SERVICE
    @Override
    public void removeService(Long id) {

        CarServices service = carServicesRepo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Service not found"));

        service.setActive(false);

        carServicesRepo.save(service);
    }


    // ACTIVATE SERVICE
    @Override
    public void activateService(Long id) {

        CarServices service = carServicesRepo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Service not found"));

        service.setActive(true);

        carServicesRepo.save(service);
    }

}

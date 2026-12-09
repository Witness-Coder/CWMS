package com.example.CarWashManagementSystem.services;

import java.util.List;

import com.example.CarWashManagementSystem.dto.CarWashDto;
import com.example.CarWashManagementSystem.entities.CarServices;
import com.example.CarWashManagementSystem.entities.CarWashRecord;

public interface CarWashService {

    void registerCar(CarWashDto dto);

    List<CarWashRecord> getAllRecords();

    List<CarServices> getAllServices();

    void markPaid(Long id);

    void markCarOut(Long id);
}

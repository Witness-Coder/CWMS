package com.example.CarWashManagementSystem.services;

import java.util.List;

import com.example.CarWashManagementSystem.entities.CarWashRecord;

public interface CarWashRecordService {
	
	CarWashRecord registerCar(
            String plateNo,
            String model,
            List<Long> serviceIds
    );

    List<CarWashRecord> getAllRecords();

    void markPaid(Long id);

    void carOut(Long id);

}

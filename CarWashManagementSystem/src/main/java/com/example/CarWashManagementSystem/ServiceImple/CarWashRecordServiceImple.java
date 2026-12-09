package com.example.CarWashManagementSystem.ServiceImple;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.CarWashManagementSystem.entities.Car;
import com.example.CarWashManagementSystem.entities.CarServices;
import com.example.CarWashManagementSystem.entities.CarWashRecord;
import com.example.CarWashManagementSystem.repositories.CarRepository;
import com.example.CarWashManagementSystem.repositories.CarServiceRepository;
import com.example.CarWashManagementSystem.repositories.CarWashRecordRepository;
import com.example.CarWashManagementSystem.services.CarWashRecordService;

@Service
public class CarWashRecordServiceImple
        implements CarWashRecordService {

    @Autowired
    private CarRepository carRepo;

    @Autowired
    private CarServiceRepository carServicesRepo;

    @Autowired
    private CarWashRecordRepository recordRepo;


    // =====================================================
    // REGISTER CAR
    // =====================================================

    @Override
    public CarWashRecord registerCar(
            String plateNo,
            String model,
            List<Long> serviceIds) {


        // Create car

        Car car = new Car();

        car.setPlateNo(plateNo);
        car.setModel(model);

        car = carRepo.save(car);


        // Get selected services

        List<CarServices> selectedServices =
                new ArrayList<>();

        double totalPrice = 0;


        for (Long serviceId : serviceIds) {

            CarServices service =
                    carServicesRepo.findById(serviceId)
                    .orElseThrow(() ->
                        new RuntimeException(
                            "Service not found"
                        )
                    );

            selectedServices.add(service);

            totalPrice += service.getPrice();
        }


        // Create record

        CarWashRecord record =
                new CarWashRecord();


        record.setCar(car);


        // Automatically generated ticket

        record.setTicketNo(
                generateTicketNumber()
        );


        // Automatically capture registration time

        record.setTimeIn(
                LocalDateTime.now()
        );


        // Time out initially empty

        record.setTimeOut(null);


        // Services

        record.setServices(
                selectedServices
        );


        // Automatically calculate total

        record.setTotalPrice(
                totalPrice
        );


        // Initial status

        record.setPaid(false);

        record.setCarOut(false);


        return recordRepo.save(record);
    }


    // =====================================================
    // GET ALL RECORDS
    // =====================================================

    @Override
    public List<CarWashRecord> getAllRecords() {

        return recordRepo.findAllByOrderByTimeInDesc();

    }


    // =====================================================
    // MARK AS PAID
    // =====================================================

    @Override
    public void markPaid(Long id) {

        CarWashRecord record =
                recordRepo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Car record not found"
                    )
                );


        if (record.isPaid()) {
            return;
        }


        record.setPaid(true);

        recordRepo.save(record);
    }


    // =====================================================
    // CAR OUT
    // =====================================================

    @Override
    public void carOut(Long id) {

        CarWashRecord record =
                recordRepo.findById(id)
                .orElseThrow(() ->
                    new RuntimeException(
                        "Car record not found"
                    )
                );


        if (record.isCarOut()) {
            return;
        }


        // Optional but recommended:
        // car should be paid before leaving

        if (!record.isPaid()) {

            throw new RuntimeException(
                "Payment must be completed before car out"
            );
        }


        record.setCarOut(true);


        // Capture exact time of car out

        record.setTimeOut(
                LocalDateTime.now()
        );


        recordRepo.save(record);
    }


    // =====================================================
    // TICKET NUMBER
    // =====================================================

    private String generateTicketNumber() {

        long nextId =
                recordRepo.count() + 1;


        return String.format(
                "CW-%05d",
                nextId
        );
    }

}
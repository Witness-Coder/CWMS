package com.example.CarWashManagementSystem.ServiceImple;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.CarWashManagementSystem.dto.CarWashDto;
import com.example.CarWashManagementSystem.entities.Car;
import com.example.CarWashManagementSystem.entities.CarServices;
import com.example.CarWashManagementSystem.entities.CarWashRecord;
import com.example.CarWashManagementSystem.repositories.CarRepository;
import com.example.CarWashManagementSystem.repositories.CarServiceRepository;
import com.example.CarWashManagementSystem.repositories.CarWashRecordRepository;
import com.example.CarWashManagementSystem.services.CarWashService;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CarWashServiceImpl implements CarWashService {

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private CarServiceRepository carServiceRepository;

    @Autowired
    private CarWashRecordRepository recordRepository;


    @Override
    public void registerCar(CarWashDto dto) {

        
        Car car = new Car();

        car.setPlateNo(dto.getPlateNo());
        car.setModel(dto.getModel());

        carRepository.save(car);


        
        List<CarServices> services =
                carServiceRepository.findAllById(dto.getServiceIds());


        
        double total = services.stream()
                .mapToDouble(CarServices::getPrice)
                .sum();


        
        CarWashRecord record = new CarWashRecord();

        record.setCar(car);

        record.setServices(services);

        record.setTotalPrice(total);

        record.setTimeIn(LocalDateTime.now());

        record.setPaid(false);

        record.setCarOut(false);

        record.setTimeOut(null);


        
        String ticketNo = "CW-" + System.currentTimeMillis();

        record.setTicketNo(ticketNo);


        
        recordRepository.save(record);
    }


    @Override
    public List<CarWashRecord> getAllRecords() {

        return recordRepository.findAll();
    }


    @Override
    public List<CarServices> getAllServices() {

        return carServiceRepository.findAll();
    }


    @Override
    public void markPaid(Long id) {

        CarWashRecord record = recordRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Record not found"));

        record.setPaid(true);

        recordRepository.save(record);
    }


    @Override
    public void markCarOut(Long id) {

        CarWashRecord record = recordRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Record not found"));

        record.setCarOut(true);

        record.setTimeOut(LocalDateTime.now());

        recordRepository.save(record);
    }
}

package com.example.CarWashManagementSystem.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.CarWashManagementSystem.entities.Car;

public interface CarRepository extends JpaRepository<Car, Long> {

	}


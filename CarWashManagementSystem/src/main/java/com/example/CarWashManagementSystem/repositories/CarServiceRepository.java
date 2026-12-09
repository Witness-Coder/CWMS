package com.example.CarWashManagementSystem.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.CarWashManagementSystem.entities.CarServices;

public interface CarServiceRepository extends JpaRepository<CarServices, Long> {
	List<CarServices> findByActiveTrue();

}

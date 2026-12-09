package com.example.CarWashManagementSystem.repositories;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.CarWashManagementSystem.entities.CarWashRecord;

public interface CarWashRecordRepository extends JpaRepository<CarWashRecord, Long> {
	
	 List<CarWashRecord> findByTimeInBetween(
	            LocalDateTime start,
	            LocalDateTime end
	    );
	 
	 

	 List<CarWashRecord> findAllByOrderByTimeInDesc();
}

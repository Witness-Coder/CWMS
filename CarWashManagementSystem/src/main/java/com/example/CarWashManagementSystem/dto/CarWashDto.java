package com.example.CarWashManagementSystem.dto;


import lombok.Data;

import java.util.List;

@Data
public class CarWashDto {

    private String plateNo;

    private String model;

    private List<Long> serviceIds;

	public String getPlateNo() {
		return plateNo;
	}

	public void setPlateNo(String plateNo) {
		this.plateNo = plateNo;
	}

	public String getModel() {
		return model;
	}

	public void setModel(String model) {
		this.model = model;
	}

	public List<Long> getServiceIds() {
		return serviceIds;
	}

	public void setServiceIds(List<Long> serviceIds) {
		this.serviceIds = serviceIds;
	}
    
    
}
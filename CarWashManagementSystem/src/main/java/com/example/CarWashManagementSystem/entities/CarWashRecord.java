package com.example.CarWashManagementSystem.entities;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name="carWashRecord")
public class CarWashRecord {
	
	    @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;

	    private String ticketNo;

	    private LocalDateTime timeIn;

	    private LocalDateTime timeOut;

	    private Double totalPrice;

	    private boolean paid=false;

	    private boolean carOut=false;


	    @ManyToOne
	    private Car car;


	    @ManyToMany
	    private List<CarServices> services;


		public Long getId() {
			return id;
		}


		public void setId(Long id) {
			this.id = id;
		}


		public String getTicketNo() {
			return ticketNo;
		}


		public void setTicketNo(String ticketNo) {
			this.ticketNo = ticketNo;
		}


		public LocalDateTime getTimeIn() {
			return timeIn;
		}


		public void setTimeIn(LocalDateTime timeIn) {
			this.timeIn = timeIn;
		}


		public LocalDateTime getTimeOut() {
			return timeOut;
		}


		public void setTimeOut(LocalDateTime timeOut) {
			this.timeOut = timeOut;
		}


		public Double getTotalPrice() {
			return totalPrice;
		}


		public void setTotalPrice(Double totalPrice) {
			this.totalPrice = totalPrice;
		}


		public boolean isPaid() {
			return paid;
		}


		public void setPaid(boolean paid) {
			this.paid = paid;
		}


		public boolean isCarOut() {
			return carOut;
		}


		public void setCarOut(boolean carOut) {
			this.carOut = carOut;
		}


		public Car getCar() {
			return car;
		}


		public void setCar(Car car) {
			this.car = car;
		}


		public List<CarServices> getServices() {
			return services;
		}


		public void setServices(List<CarServices> services) {
			this.services = services;
		}
	    
	    
	    

	}



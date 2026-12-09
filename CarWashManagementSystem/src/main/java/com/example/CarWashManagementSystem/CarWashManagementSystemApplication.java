package com.example.CarWashManagementSystem;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.boot.web.servlet.support.SpringBootServletInitializer;

@SpringBootApplication
public class CarWashManagementSystemApplication extends SpringBootServletInitializer {

	
	@Override
	protected SpringApplicationBuilder configure(
			SpringApplicationBuilder application) {
		return application.sources(CarWashManagementSystemApplication.class);
	}
	
	public static void main(String[] args) {
		SpringApplication.run(CarWashManagementSystemApplication.class, args);
	}

}

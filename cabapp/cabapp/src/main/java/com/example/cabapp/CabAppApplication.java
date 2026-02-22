// backend/src/main/java/com/example/cabapp/CabAppApplication.java
package com.example.cabapp;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.example.cabapp.model.Driver;
import com.example.cabapp.model.User;
import com.example.cabapp.repository.DriverRepository;
import com.example.cabapp.repository.UserRepository;

@SpringBootApplication
public class CabAppApplication {
    public static void main(String[] args) {
        SpringApplication.run(CabAppApplication.class, args);
    }

    // seed a few drivers and users on start
    @Bean
    CommandLineRunner seedData(DriverRepository driverRepo, UserRepository userRepo){
        return args -> {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

            // Seed a default user if not exists
            if(userRepo.findByEmail("user@example.com").isEmpty()){
                User user = new User();
                user.setName("Test User");
                user.setEmail("user@example.com");
                user.setPassword(encoder.encode("password"));
                user.setRole("USER");
                userRepo.save(user);
            }

            // Seed drivers if not exists
            if(driverRepo.findByEmail("driver").isEmpty()){
                driverRepo.save(new Driver(null,"Driver","driver",encoder.encode("Driver@123"),"DRIVER","Toyota Innova",12.9716,77.5946,true,0.0));
            }
            if(driverRepo.findByEmail("ravi@example.com").isEmpty()){
                driverRepo.save(new Driver(null,"Ravi","ravi@example.com",encoder.encode("password"),"DRIVER","Swift Dzire",12.9750,77.5938,true,0.0));
            }
            if(driverRepo.findByEmail("asha@example.com").isEmpty()){
                driverRepo.save(new Driver(null,"Asha","asha@example.com",encoder.encode("password"),"DRIVER","Hyundai",12.9680,77.6000,true,0.0));
            }
        };
    }
}

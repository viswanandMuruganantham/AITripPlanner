package com.example.cabapp.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import com.example.cabapp.repository.*;
import com.example.cabapp.model.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins="*")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final DriverRepository driverRepo;
    private final RideRepository rideRepo;
    private final UserRepository userRepo;

    public AdminController(DriverRepository driverRepo, RideRepository rideRepo, UserRepository userRepo){
        this.driverRepo = driverRepo;
        this.rideRepo = rideRepo;
        this.userRepo = userRepo;
    }

    @PostMapping("/drivers")
    public ResponseEntity<?> addDriver(@RequestBody Map<String,Object> body){
        String name = (String) body.get("name");
        String email = (String) body.get("email");
        String password = (String) body.get("password");
        String vehicle = (String) body.get("vehicle");
        Double latitude = Double.valueOf(body.get("latitude").toString());
        Double longitude = Double.valueOf(body.get("longitude").toString());

        Driver driver = new Driver();
        driver.setName(name);
        driver.setEmail(email);
        driver.setPassword(password);
        driver.setRole("DRIVER");
        driver.setVehicle(vehicle);
        driver.setLat(latitude);
        driver.setLng(longitude);
        driver.setAvailable(true);

        driverRepo.save(driver);
        return ResponseEntity.ok(Map.of("message", "Driver added successfully", "driverId", driver.getId()));
    }

    @GetMapping("/drivers")
    public ResponseEntity<?> getAllDrivers(){
        List<Driver> drivers = driverRepo.findAll();
        return ResponseEntity.ok(drivers);
    }

    @PutMapping("/drivers/{id}/free")
    public ResponseEntity<?> freeDriver(@PathVariable Long id){
        Driver driver = driverRepo.findById(id).orElse(null);
        if(driver == null){
            return ResponseEntity.notFound().build();
        }

        driver.setAvailable(true);

        // Find and complete any ongoing rides for this driver
        List<Ride> ongoingRides = rideRepo.findByDriverAndStatus(driver, "ONGOING");
        for(Ride ride : ongoingRides){
            ride.setStatus("COMPLETED");
            rideRepo.save(ride);
        }

        driverRepo.save(driver);
        return ResponseEntity.ok(Map.of("message", "Driver freed successfully"));
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(){
        long totalDrivers = driverRepo.count();
        long availableDrivers = driverRepo.findByAvailableTrue().size();
        long totalRides = rideRepo.count();
        long ongoingRides = rideRepo.findByStatus("ONGOING").size();

        return ResponseEntity.ok(Map.of(
            "totalDrivers", totalDrivers,
            "availableDrivers", availableDrivers,
            "totalRides", totalRides,
            "ongoingRides", ongoingRides
        ));
    }
}

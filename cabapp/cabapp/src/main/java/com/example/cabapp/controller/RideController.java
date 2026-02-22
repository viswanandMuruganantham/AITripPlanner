// backend/src/main/java/com/example/cabapp/controller/RideController.java
package com.example.cabapp.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import com.example.cabapp.repository.*;
import com.example.cabapp.model.*;
import java.util.*;

@RestController
@RequestMapping("/api/rides")
@CrossOrigin(origins="*")
public class RideController {
    private final RideRepository rideRepo;
    private final DriverRepository driverRepo;
    private final UserRepository userRepo;

    public RideController(RideRepository rideRepo, DriverRepository driverRepo, UserRepository userRepo){
        this.rideRepo = rideRepo; this.driverRepo = driverRepo; this.userRepo = userRepo;
    }

    @PostMapping("/book")
    public ResponseEntity<?> book(@RequestBody Map<String,String> body, Authentication auth){
        String email = (String) auth.getPrincipal();
        User rider = userRepo.findByEmail(email).orElseThrow();
        String pickup = body.get("pickup");
        String dropoff = body.get("dropoff");

        Ride r = new Ride();
        r.setRider(rider);
        r.setPickup(pickup);
        r.setDropoff(dropoff);
        r.setFare(calculateFare(pickup, dropoff));
        r.setStatus("REQUESTED");
        rideRepo.save(r);

        Map<String,Object> resp = new HashMap<>();
        resp.put("rideId", r.getId());
        resp.put("fare", r.getFare());
        return ResponseEntity.ok(resp);
    }

    @PostMapping("/cancel/{rideId}")
    public ResponseEntity<?> cancelRide(@PathVariable Long rideId, Authentication auth) {
        String email = (String) auth.getPrincipal();
        User rider = userRepo.findByEmail(email).orElseThrow();
        Ride ride = rideRepo.findById(rideId).orElse(null);
        if (ride == null || !ride.getRider().getId().equals(rider.getId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ride not found or unauthorized"));
        }
        if ("COMPLETED".equals(ride.getStatus()) || "CANCELLED".equals(ride.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Cannot cancel completed or cancelled ride"));
        }
        ride.setStatus("CANCELLED");
        rideRepo.save(ride);
        return ResponseEntity.ok(Map.of("message", "Ride cancelled successfully"));
    }

    @PostMapping("/pay-cash/{rideId}")
    public ResponseEntity<?> payCash(@PathVariable Long rideId, Authentication auth) {
        String email = (String) auth.getPrincipal();
        User rider = userRepo.findByEmail(email).orElseThrow();
        Ride ride = rideRepo.findById(rideId).orElse(null);
        if (ride == null || !ride.getRider().getId().equals(rider.getId())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ride not found or unauthorized"));
        }
        if (!"REQUESTED".equals(ride.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Ride is not in a payable state"));
        }
        ride.setPaymentStatus("PAID");
        // Assign driver and start ride
        List<Driver> availableDrivers = driverRepo.findByAvailableTrue();
        if (!availableDrivers.isEmpty()) {
            Driver driver = availableDrivers.get(0);
            driver.setAvailable(false);
            driverRepo.save(driver);
            ride.setDriver(driver);
        }
        ride.setStatus("ONGOING");
        rideRepo.save(ride);
        return ResponseEntity.ok(Map.of("message", "Ride started with cash payment"));
    }

    @GetMapping("/my-rides")
    public ResponseEntity<?> myRides(Authentication auth){
        String email = (String) auth.getPrincipal();
        User rider = userRepo.findByEmail(email).orElseThrow();
        return ResponseEntity.ok(rideRepo.findByRider(rider));
    }

    private double calculateFare(String pickup, String dropoff){
        // simple fixed fare for demo
        return 120.0;
    }
}

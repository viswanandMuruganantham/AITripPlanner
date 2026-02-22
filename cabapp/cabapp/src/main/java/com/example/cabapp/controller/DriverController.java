// backend/src/main/java/com/example/cabapp/controller/DriverController.java
package com.example.cabapp.controller;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import com.example.cabapp.repository.DriverRepository;
import com.example.cabapp.repository.RideRepository;
import com.example.cabapp.model.Driver;
import com.example.cabapp.model.Ride;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/drivers")
@CrossOrigin(origins="*")
public class DriverController {
    private final DriverRepository driverRepo;
    private final RideRepository rideRepo;

    public DriverController(DriverRepository driverRepo, RideRepository rideRepo){
        this.driverRepo = driverRepo;
        this.rideRepo = rideRepo;
    }

    @GetMapping("/available")
    public List<Driver> availableDrivers(){ return driverRepo.findByAvailableTrue(); }

    @GetMapping("/availability")
    public ResponseEntity<?> getAvailability(Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        return ResponseEntity.ok(Map.of("available", driver.isAvailable()));
    }

    @PostMapping("/availability")
    public ResponseEntity<?> toggleAvailability(Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        driver.setAvailable(!driver.isAvailable());
        driverRepo.save(driver);
        return ResponseEntity.ok(Map.of("available", driver.isAvailable()));
    }

    @GetMapping("/rides/new")
    public ResponseEntity<?> newRideRequests(){
        List<Ride> newRides = rideRepo.findByStatus("REQUESTED");
        return ResponseEntity.ok(newRides);
    }

    @PostMapping("/rides/{rideId}/accept")
    public ResponseEntity<?> acceptRide(@PathVariable Long rideId, Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        Ride ride = rideRepo.findById(rideId).orElse(null);
        if(ride == null || !"REQUESTED".equals(ride.getStatus())){
            return ResponseEntity.badRequest().body(Map.of("error", "Ride not available"));
        }
        ride.setDriver(driver);
        ride.setStatus("ONGOING");
        driver.setAvailable(false);
        driverRepo.save(driver);
        rideRepo.save(ride);
        return ResponseEntity.ok(Map.of("message", "Ride accepted"));
    }

    @PostMapping("/rides/{rideId}/reject")
    public ResponseEntity<?> rejectRide(@PathVariable Long rideId, Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        Ride ride = rideRepo.findById(rideId).orElse(null);
        if(ride == null || !"REQUESTED".equals(ride.getStatus())){
            return ResponseEntity.badRequest().body(Map.of("error", "Ride not available"));
        }
        // For simplicity, just leave it as REQUESTED for another driver
        return ResponseEntity.ok(Map.of("message", "Ride rejected"));
    }

    @GetMapping("/rides/current")
    public ResponseEntity<?> currentRide(Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        List<Ride> ongoingRides = rideRepo.findByDriverAndStatus(driver, "ONGOING");
        if(ongoingRides.isEmpty()){
            return ResponseEntity.ok(Map.of("ride", null));
        }
        return ResponseEntity.ok(Map.of("ride", ongoingRides.get(0)));
    }

    @PostMapping("/rides/{rideId}/complete")
    public ResponseEntity<?> completeRide(@PathVariable Long rideId, Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        Ride ride = rideRepo.findById(rideId).orElse(null);
        if(ride == null || !ride.getDriver().getId().equals(driver.getId()) || !"ONGOING".equals(ride.getStatus())){
            return ResponseEntity.badRequest().body(Map.of("error","Invalid ride"));
        }
        ride.setStatus("COMPLETED");
        rideRepo.save(ride);

        // Update driver's total earnings
        driver.setTotalEarnings(driver.getTotalEarnings() + ride.getFare() + 50.0);

        // Make driver available again
        driver.setAvailable(true);
        driverRepo.save(driver);

        return ResponseEntity.ok(Map.of("message","Ride completed"));
    }

    @GetMapping("/earnings")
    public ResponseEntity<?> earnings(Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        return ResponseEntity.ok(Map.of("totalEarnings", driver.getTotalEarnings(), "completedRides", rideRepo.findByDriverIdAndStatus(driver.getId(), "COMPLETED").size()));
    }

    @GetMapping("/rides/history")
    public ResponseEntity<?> rideHistory(Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        List<Ride> completedRides = rideRepo.findByDriverIdAndStatus(driver.getId(), "COMPLETED");
        return ResponseEntity.ok(completedRides);
    }

    @PostMapping("/withdraw")
    public ResponseEntity<?> withdrawEarnings(Authentication auth){
        String email = (String) auth.getPrincipal();
        Driver driver = driverRepo.findByEmail(email).orElseThrow();
        driver.setTotalEarnings(0.0);
        driverRepo.save(driver);
        return ResponseEntity.ok(Map.of("message", "Earnings withdrawn successfully"));
    }
}

// backend/src/main/java/com/example/cabapp/controller/AuthController.java
package com.example.cabapp.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import com.example.cabapp.repository.UserRepository;
import com.example.cabapp.repository.DriverRepository;
import com.example.cabapp.model.User;
import com.example.cabapp.model.Driver;
import com.example.cabapp.security.JwtUtil;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {
    private final UserRepository userRepo;
    private final DriverRepository driverRepo;
    private final BCryptPasswordEncoder encoder;
    private final JwtUtil jwt;

    public AuthController(UserRepository userRepo, DriverRepository driverRepo, BCryptPasswordEncoder encoder, JwtUtil jwt){
        this.userRepo = userRepo;
        this.driverRepo = driverRepo;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String,String> body){
        String name = body.get("name");
        String email = body.get("email");
        String password = body.get("password");
        if(userRepo.findByEmail(email).isPresent()){
            return ResponseEntity.badRequest().body(Map.of("error","Email already taken"));
        }
        User u = new User();
        u.setName(name);
        u.setEmail(email);
        u.setPassword(encoder.encode(password));
        userRepo.save(u);
        String token = jwt.generateToken(email);
        return ResponseEntity.ok(Map.of("token",token));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String,String> body){
        String email = body.get("email");
        String password = body.get("password");
        return userRepo.findByEmail(email)
                .map(u -> {
                    if(encoder.matches(password, u.getPassword())){
                        return ResponseEntity.ok(Map.of("token", jwt.generateToken(email)));
                    } else {
                        return ResponseEntity.status(401).body(Map.of("error","Invalid credentials"));
                    }
                }).orElse(ResponseEntity.status(404).body(Map.of("error","User not found")));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String,String> body){
        String email = body.get("email");
        String password = body.get("password");

        // Check for default admin credentials
        if("admin".equals(email) && "Admin@123".equals(password)){
            // Create admin user if doesn't exist
            User admin = userRepo.findByEmail("admin").orElse(null);
            if(admin == null){
                admin = new User();
                admin.setName("Administrator");
                admin.setEmail("admin");
                admin.setPassword(encoder.encode("Admin@123"));
                admin.setRole("ADMIN");
                userRepo.save(admin);
            }
            return ResponseEntity.ok(Map.of("token", jwt.generateToken("admin"), "role", "ADMIN"));
        }

        // Regular admin login
        return userRepo.findByEmail(email)
                .filter(u -> "ADMIN".equals(u.getRole()))
                .map(u -> {
                    if(encoder.matches(password, u.getPassword())){
                        return ResponseEntity.ok(Map.of("token", jwt.generateToken(email), "role", "ADMIN"));
                    } else {
                        return ResponseEntity.status(401).body(Map.of("error","Invalid admin credentials"));
                    }
                }).orElse(ResponseEntity.status(404).body(Map.of("error","Admin user not found")));
    }

    @PostMapping("/driver/login")
    public ResponseEntity<?> driverLogin(@RequestBody Map<String,String> body){
        String email = body.get("email");
        String password = body.get("password");

        // Check for default driver credentials
        if("driver".equals(email) && "Driver@123".equals(password)){
            // Create default driver if doesn't exist
            Driver driver = driverRepo.findByEmail("driver").orElse(null);
            if(driver == null){
                driver = new Driver();
                driver.setName("Default Driver");
                driver.setEmail("driver");
                driver.setPassword(encoder.encode("Driver@123"));
                driver.setRole("DRIVER");
                driver.setVehicle("Sedan");
                driver.setLat(13.0827);
                driver.setLng(80.2707);
                driver.setAvailable(true);
                driverRepo.save(driver);
            }
            return ResponseEntity.ok(Map.of("token", jwt.generateToken("driver"), "role", "DRIVER"));
        }

        // Regular driver login
        return driverRepo.findByEmail(email)
                .map(d -> {
                    if(encoder.matches(password, d.getPassword())){
                        return ResponseEntity.ok(Map.of("token", jwt.generateToken(email), "role", "DRIVER"));
                    } else {
                        return ResponseEntity.status(401).body(Map.of("error","Invalid driver credentials"));
                    }
                }).orElse(ResponseEntity.status(404).body(Map.of("error","Driver not found")));
    }
}

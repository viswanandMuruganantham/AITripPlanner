package com.example.cabapp.controller;

import com.example.cabapp.model.Ride;
import com.example.cabapp.model.Driver;
import com.example.cabapp.repository.RideRepository;
import com.example.cabapp.repository.DriverRepository;
import com.stripe.Stripe;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
public class PaymentController {

    private final RideRepository rideRepository;
    private final DriverRepository driverRepository;

    public PaymentController(RideRepository rideRepository, DriverRepository driverRepository, @Value("${stripe.secret.key}") String stripeApiKey) {
        this.rideRepository = rideRepository;
        this.driverRepository = driverRepository;
        Stripe.apiKey = stripeApiKey;
    }

    @PostMapping("/create-intent")
    public ResponseEntity<?> createPaymentIntent(@RequestBody Map<String, Object> body) {
        try {
            Long rideId = Long.valueOf(body.get("rideId").toString());
            Ride ride = rideRepository.findById(rideId).orElseThrow(() -> new RuntimeException("Ride not found"));

            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount((long) (ride.getFare() * 100)) // amount in cents
                    .setCurrency("usd")
                    .setAutomaticPaymentMethods(
                            PaymentIntentCreateParams.AutomaticPaymentMethods.builder()
                                    .setEnabled(true)
                                    .build()
                    )
                    .build();

            PaymentIntent intent = PaymentIntent.create(params);

            ride.setPaymentIntentId(intent.getId());
            rideRepository.save(ride);

            return ResponseEntity.ok(Map.of(
                    "clientSecret", intent.getClientSecret(),
                    "paymentIntentId", intent.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/confirm")
    public ResponseEntity<?> confirmPayment(@RequestBody Map<String, Object> body) {
        try {
            String paymentIntentId = (String) body.get("paymentIntentId");
            Ride ride = rideRepository.findByPaymentIntentId(paymentIntentId);
            if (ride == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Ride not found"));
            }

            PaymentIntent intent = PaymentIntent.retrieve(paymentIntentId);
            if ("succeeded".equals(intent.getStatus())) {
                ride.setPaymentStatus("PAID");
                // Now assign driver and start ride
                // Find available driver
                java.util.List<Driver> availableDrivers = driverRepository.findByAvailableTrue();
                if (!availableDrivers.isEmpty()) {
                    Driver driver = availableDrivers.get(0);
                    driver.setAvailable(false);
                    driverRepository.save(driver);
                    ride.setDriver(driver);
                }
                ride.setStatus("ONGOING");
                rideRepository.save(ride);
                return ResponseEntity.ok(Map.of("message", "Payment confirmed and ride started"));
            } else {
                ride.setPaymentStatus("FAILED");
                rideRepository.save(ride);
                return ResponseEntity.badRequest().body(Map.of("error", "Payment failed"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}

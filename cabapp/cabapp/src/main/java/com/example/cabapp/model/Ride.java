// backend/src/main/java/com/example/cabapp/model/Ride.java
package com.example.cabapp.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
public class Ride {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private User rider;

    @ManyToOne
    private Driver driver;

    private String pickup;
    private String dropoff;
    private String status = "REQUESTED"; // REQUESTED, ONGOING, COMPLETED, CANCELLED
    private double fare;
    private String paymentIntentId;
    private String paymentStatus = "PENDING"; // PENDING, PAID, FAILED, CASH
    private Instant createdAt = Instant.now();

    public Ride() {}

    public Ride(Long id, User rider, Driver driver, String pickup, String dropoff, String status, double fare, String paymentIntentId, String paymentStatus, Instant createdAt) {
        this.id = id;
        this.rider = rider;
        this.driver = driver;
        this.pickup = pickup;
        this.dropoff = dropoff;
        this.status = status;
        this.fare = fare;
        this.paymentIntentId = paymentIntentId;
        this.paymentStatus = paymentStatus;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getRider() {
        return rider;
    }

    public void setRider(User rider) {
        this.rider = rider;
    }

    public Driver getDriver() {
        return driver;
    }

    public void setDriver(Driver driver) {
        this.driver = driver;
    }

    public String getPickup() {
        return pickup;
    }

    public void setPickup(String pickup) {
        this.pickup = pickup;
    }

    public String getDropoff() {
        return dropoff;
    }

    public void setDropoff(String dropoff) {
        this.dropoff = dropoff;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public double getFare() {
        return fare;
    }

    public void setFare(double fare) {
        this.fare = fare;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public String getPaymentIntentId() {
        return paymentIntentId;
    }

    public void setPaymentIntentId(String paymentIntentId) {
        this.paymentIntentId = paymentIntentId;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }
}

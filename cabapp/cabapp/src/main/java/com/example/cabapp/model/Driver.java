// backend/src/main/java/com/example/cabapp/model/Driver.java
package com.example.cabapp.model;

import jakarta.persistence.*;

@Entity
public class Driver {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    private String name;
    private String email;
    private String password;
    private String role = "DRIVER";
    private String vehicle;
    private double lat;
    private double lng;
    private boolean available = true;
    @Column(columnDefinition = "DOUBLE DEFAULT 0.0")
    private double totalEarnings = 0.0;

    public Driver(){ }
    public Driver(Long id, String name, String email, String password, String role, String vehicle, double lat, double lng, boolean available, double totalEarnings){
        this.id=id; this.name=name; this.email=email; this.password=password; this.role=role; this.vehicle=vehicle; this.lat=lat; this.lng=lng; this.available=available; this.totalEarnings=totalEarnings;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getVehicle() { return vehicle; }
    public void setVehicle(String vehicle) { this.vehicle = vehicle; }
    public double getLat() { return lat; }
    public void setLat(double lat) { this.lat = lat; }
    public double getLng() { return lng; }
    public void setLng(double lng) { this.lng = lng; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
    public double getTotalEarnings() { return totalEarnings; }
    public void setTotalEarnings(double totalEarnings) { this.totalEarnings = totalEarnings; }
}

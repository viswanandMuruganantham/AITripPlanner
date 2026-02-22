// backend/src/main/java/com/example/cabapp/repository/RideRepository.java
package com.example.cabapp.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.cabapp.model.Ride;
import com.example.cabapp.model.User;
import com.example.cabapp.model.Driver;
import java.util.List;
public interface RideRepository extends JpaRepository<Ride, Long> {
    List<Ride> findByRider(User rider);
    List<Ride> findByDriverAndStatus(Driver driver, String status);
    List<Ride> findByDriverIdAndStatus(Long driverId, String status);
    List<Ride> findByStatus(String status);
    Ride findByPaymentIntentId(String paymentIntentId);
    List<Ride> findByDriver(Driver driver);
}

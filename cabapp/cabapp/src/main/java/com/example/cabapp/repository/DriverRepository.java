// backend/src/main/java/com/example/cabapp/repository/DriverRepository.java
package com.example.cabapp.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.cabapp.model.Driver;
import java.util.List;
import java.util.Optional;
public interface DriverRepository extends JpaRepository<Driver, Long> {
    List<Driver> findByAvailableTrue();
    Optional<Driver> findByEmail(String email);
}

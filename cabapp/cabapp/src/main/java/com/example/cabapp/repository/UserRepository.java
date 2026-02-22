// backend/src/main/java/com/example/cabapp/repository/UserRepository.java
package com.example.cabapp.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.cabapp.model.User;
import java.util.Optional;
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
}

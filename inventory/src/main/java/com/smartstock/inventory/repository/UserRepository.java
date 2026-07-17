package com.smartstock.inventory.repository;

import com.smartstock.inventory.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    // 🔑 Phone + OTP login (Admin) ku venum
    Optional<User> findByPhone(String phone);

    // 🔑 Staff management ku venum (StaffController use pண்றது)
    List<User> findByOwnerIdAndRole(Long ownerId, String role);
}
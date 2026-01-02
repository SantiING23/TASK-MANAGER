package com.taskmanager.domain.repository;

import com.taskmanager.domain.model.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    Optional<Company> findBySecretCode(String secretCode);
    boolean existsBySecretCode(String secretCode);
}

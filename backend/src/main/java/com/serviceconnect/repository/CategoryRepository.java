package com.serviceconnect.repository;

import com.serviceconnect.model.Category;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {
  List<Category> findByActiveTrue();
  boolean existsByNameIgnoreCase(String name);
}

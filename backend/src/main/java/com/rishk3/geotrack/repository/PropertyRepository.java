package com.rishk3.geotrack.repository;

import com.rishk3.geotrack.model.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {
    List<Property> findByTypeIgnoreCase(String type);
    List<Property> findByStatusIgnoreCase(String status);
    List<Property> findByNameContainingIgnoreCase(String name);

    @Query("SELECT p FROM Property p WHERE p.latitude BETWEEN :minLat AND :maxLat AND p.longitude BETWEEN :minLng AND :maxLng")
    List<Property> findInBounds(@Param("minLat") double minLat, @Param("maxLat") double maxLat,
                                @Param("minLng") double minLng, @Param("maxLng") double maxLng);
}

package com.rishk3.geotrack.controller;

import com.rishk3.geotrack.model.Property;
import com.rishk3.geotrack.repository.PropertyRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "*")
public class PropertyController {

    private final PropertyRepository repository;

    public PropertyController(PropertyRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Property> getAll(@RequestParam(required = false) String type,
                                 @RequestParam(required = false) String status,
                                 @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) return repository.findByNameContainingIgnoreCase(search);
        if (type != null) return repository.findByTypeIgnoreCase(type);
        if (status != null) return repository.findByStatusIgnoreCase(status);
        return repository.findAll();
    }

    @GetMapping("/bounds")
    public List<Property> getInBounds(@RequestParam double minLat, @RequestParam double maxLat,
                                      @RequestParam double minLng, @RequestParam double maxLng) {
        return repository.findInBounds(minLat, maxLat, minLng, maxLng);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Property> getById(@PathVariable Long id) {
        return repository.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Property create(@RequestBody Property property) {
        return repository.save(property);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Property> update(@PathVariable Long id, @RequestBody Property property) {
        return repository.findById(id).map(existing -> {
            existing.setName(property.getName());
            existing.setAddress(property.getAddress());
            existing.setType(property.getType());
            existing.setLatitude(property.getLatitude());
            existing.setLongitude(property.getLongitude());
            existing.setArea(property.getArea());
            existing.setPrice(property.getPrice());
            existing.setStatus(property.getStatus());
            existing.setNotes(property.getNotes());
            return ResponseEntity.ok(repository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) return ResponseEntity.notFound().build();
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

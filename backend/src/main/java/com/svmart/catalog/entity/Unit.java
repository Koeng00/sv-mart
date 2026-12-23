package com.svmart.catalog.entity;

import com.svmart.common.audit.BaseAuditableEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Entity
@Table(name = "units")
public class Unit extends BaseAuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "unit_id")
    private Long unitId;

    @Column(name = "public_id", nullable = false, unique = true, updatable = false)
    private UUID publicId;

    @Column(nullable = false, unique = true, length = 30)
    private String code;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(name = "allows_fraction", nullable = false)
    private boolean allowsFraction = false;

    @PrePersist
    void assignPublicId() {
        if (publicId == null) publicId = UUID.randomUUID();
    }
}

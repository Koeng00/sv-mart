package com.svmart.inventory.repository;

import com.svmart.inventory.entity.StockLog;
import com.svmart.inventory.entity.StockLogType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.UUID;

public interface StockLogRepository extends JpaRepository<StockLog, Long> {

    @Query(
        value = """
            SELECT sl FROM StockLog sl
            JOIN FETCH sl.product p
            LEFT JOIN FETCH sl.supplier s
            JOIN FETCH sl.createdBy u
            WHERE (:productPublicId IS NULL OR p.publicId = :productPublicId)
              AND (:type IS NULL OR sl.type = :type)
              AND (:from IS NULL OR sl.createdAt >= :from)
              AND (:to IS NULL OR sl.createdAt <= :to)
            """,
        countQuery = """
            SELECT COUNT(sl) FROM StockLog sl
            JOIN sl.product p
            WHERE (:productPublicId IS NULL OR p.publicId = :productPublicId)
              AND (:type IS NULL OR sl.type = :type)
              AND (:from IS NULL OR sl.createdAt >= :from)
              AND (:to IS NULL OR sl.createdAt <= :to)
            """
    )
    Page<StockLog> searchStockLogs(
            @Param("productPublicId") UUID productPublicId,
            @Param("type") StockLogType type,
            @Param("from") Instant from,
            @Param("to") Instant to,
            Pageable pageable
    );
}

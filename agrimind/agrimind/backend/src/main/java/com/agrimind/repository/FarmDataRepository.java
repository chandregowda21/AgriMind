package com.agrimind.repository;

import com.agrimind.model.FarmData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FarmDataRepository extends JpaRepository<FarmData, Long> {

    List<FarmData> findBySessionIdOrderByCreatedAtDesc(String sessionId);

    List<FarmData> findTop10ByOrderByCreatedAtDesc();
}

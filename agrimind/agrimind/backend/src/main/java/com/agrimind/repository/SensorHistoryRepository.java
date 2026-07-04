package com.agrimind.repository;

import com.agrimind.model.SensorHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SensorHistoryRepository extends JpaRepository<SensorHistory, Long> {

    List<SensorHistory> findBySessionIdOrderByRecordedAtAsc(String sessionId);

    List<SensorHistory> findTop20ByOrderByRecordedAtDesc();
}

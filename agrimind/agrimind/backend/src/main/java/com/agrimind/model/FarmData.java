package com.agrimind.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "farm_data")
public class FarmData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "soil_type", nullable = false, length = 50)
    private String soilType;

    @Column(name = "moisture", nullable = false)
    private Double moisture;

    @Column(name = "temperature", nullable = false)
    private Double temperature;

    @Column(name = "humidity", nullable = false)
    private Double humidity;

    @Column(name = "irrigation_rec", length = 300)
    private String irrigationRec;

    @Column(name = "crop_rec", length = 300)
    private String cropRec;

    @Column(name = "fertilizer_rec", length = 500)
    private String fertilizerRec;

    @Column(name = "session_id", length = 100)
    private String sessionId;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public FarmData() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getSoilType() { return soilType; }
    public void setSoilType(String soilType) { this.soilType = soilType; }

    public Double getMoisture() { return moisture; }
    public void setMoisture(Double moisture) { this.moisture = moisture; }

    public Double getTemperature() { return temperature; }
    public void setTemperature(Double temperature) { this.temperature = temperature; }

    public Double getHumidity() { return humidity; }
    public void setHumidity(Double humidity) { this.humidity = humidity; }

    public String getIrrigationRec() { return irrigationRec; }
    public void setIrrigationRec(String irrigationRec) { this.irrigationRec = irrigationRec; }

    public String getCropRec() { return cropRec; }
    public void setCropRec(String cropRec) { this.cropRec = cropRec; }

    public String getFertilizerRec() { return fertilizerRec; }
    public void setFertilizerRec(String fertilizerRec) { this.fertilizerRec = fertilizerRec; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

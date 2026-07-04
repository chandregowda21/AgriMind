package com.agrimind.dto;

import jakarta.validation.constraints.*;

public class FarmDataRequest {

    @NotNull(message = "Soil type is required")
    @NotBlank(message = "Soil type cannot be blank")
    private String soilType;

    @NotNull(message = "Moisture is required")
    @Min(value = 0, message = "Moisture must be at least 0")
    @Max(value = 100, message = "Moisture must be at most 100")
    private Double moisture;

    @NotNull(message = "Temperature is required")
    @Min(value = -10, message = "Temperature must be at least -10")
    @Max(value = 50, message = "Temperature must be at most 50")
    private Double temperature;

    @NotNull(message = "Humidity is required")
    @Min(value = 0, message = "Humidity must be at least 0")
    @Max(value = 100, message = "Humidity must be at most 100")
    private Double humidity;

    private String sessionId;

    public FarmDataRequest() {}

    public FarmDataRequest(String soilType, Double moisture, Double temperature, Double humidity, String sessionId) {
        this.soilType = soilType;
        this.moisture = moisture;
        this.temperature = temperature;
        this.humidity = humidity;
        this.sessionId = sessionId;
    }

    public String getSoilType() { return soilType; }
    public void setSoilType(String soilType) { this.soilType = soilType; }

    public Double getMoisture() { return moisture; }
    public void setMoisture(Double moisture) { this.moisture = moisture; }

    public Double getTemperature() { return temperature; }
    public void setTemperature(Double temperature) { this.temperature = temperature; }

    public Double getHumidity() { return humidity; }
    public void setHumidity(Double humidity) { this.humidity = humidity; }

    public String getSessionId() { return sessionId; }
    public void setSessionId(String sessionId) { this.sessionId = sessionId; }

    @Override
    public String toString() {
        return "FarmDataRequest{soilType='" + soilType + "', moisture=" + moisture +
               ", temperature=" + temperature + ", humidity=" + humidity + "}";
    }
}

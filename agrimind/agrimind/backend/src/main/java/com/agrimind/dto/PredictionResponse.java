package com.agrimind.dto;

public class PredictionResponse {

    private String irrigation;
    private String cropRecommendation;
    private String fertilizerRecommendation;
    private String explanation;
    private String alertLevel;
    private boolean success;
    private String message;

    public PredictionResponse() {}

    public PredictionResponse(String irrigation, String cropRecommendation, String fertilizerRecommendation,
                               String explanation, String alertLevel, boolean success, String message) {
        this.irrigation = irrigation;
        this.cropRecommendation = cropRecommendation;
        this.fertilizerRecommendation = fertilizerRecommendation;
        this.explanation = explanation;
        this.alertLevel = alertLevel;
        this.success = success;
        this.message = message;
    }

    public String getIrrigation() { return irrigation; }
    public void setIrrigation(String irrigation) { this.irrigation = irrigation; }

    public String getCropRecommendation() { return cropRecommendation; }
    public void setCropRecommendation(String cropRecommendation) { this.cropRecommendation = cropRecommendation; }

    public String getFertilizerRecommendation() { return fertilizerRecommendation; }
    public void setFertilizerRecommendation(String fertilizerRecommendation) { this.fertilizerRecommendation = fertilizerRecommendation; }

    public String getExplanation() { return explanation; }
    public void setExplanation(String explanation) { this.explanation = explanation; }

    public String getAlertLevel() { return alertLevel; }
    public void setAlertLevel(String alertLevel) { this.alertLevel = alertLevel; }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}

package com.agrimind.service;

import com.agrimind.dto.FarmDataRequest;
import com.agrimind.dto.PredictionResponse;
import com.agrimind.model.FarmData;
import com.agrimind.model.SensorHistory;
import com.agrimind.repository.FarmDataRepository;
import com.agrimind.repository.SensorHistoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.logging.Logger;

@Service
public class PredictionService {

    private static final Logger log = Logger.getLogger(PredictionService.class.getName());

    private final FarmDataRepository farmDataRepository;
    private final SensorHistoryRepository sensorHistoryRepository;

    public PredictionService(FarmDataRepository farmDataRepository, SensorHistoryRepository sensorHistoryRepository) {
        this.farmDataRepository = farmDataRepository;
        this.sensorHistoryRepository = sensorHistoryRepository;
    }

    public PredictionResponse generatePrediction(FarmDataRequest request) {
        log.info("Generating prediction for request: " + request);

        String irrigation = determineIrrigation(request.getMoisture());
        String crop = determineCrop(request.getSoilType(), request.getTemperature());
        String fertilizer = determineFertilizer(request.getSoilType(), request.getMoisture());
        String alertLevel = determineAlertLevel(request.getMoisture(), request.getHumidity());
        String explanation = generateExplanation(request, irrigation, crop, fertilizer);

        PredictionResponse response = new PredictionResponse();
        response.setIrrigation(irrigation);
        response.setCropRecommendation(crop);
        response.setFertilizerRecommendation(fertilizer);
        response.setExplanation(explanation);
        response.setAlertLevel(alertLevel);
        response.setSuccess(true);
        response.setMessage("Prediction generated successfully");

        return response;
    }

    public FarmData saveFarmData(FarmDataRequest request, PredictionResponse prediction) {
        FarmData farmData = new FarmData();
        farmData.setSoilType(request.getSoilType());
        farmData.setMoisture(request.getMoisture());
        farmData.setTemperature(request.getTemperature());
        farmData.setHumidity(request.getHumidity());
        farmData.setIrrigationRec(prediction.getIrrigation());
        farmData.setCropRec(prediction.getCropRecommendation());
        farmData.setFertilizerRec(prediction.getFertilizerRecommendation());
        farmData.setSessionId(request.getSessionId());

        FarmData saved = farmDataRepository.save(farmData);

        // Also save to sensor history
        SensorHistory history = new SensorHistory();
        history.setMoisture(request.getMoisture());
        history.setTemperature(request.getTemperature());
        history.setHumidity(request.getHumidity());
        history.setSessionId(request.getSessionId());
        sensorHistoryRepository.save(history);

        log.info("Saved farm data with id: " + saved.getId());
        return saved;
    }

    public List<FarmData> getHistory(String sessionId) {
        return farmDataRepository.findBySessionIdOrderByCreatedAtDesc(sessionId);
    }

    public List<SensorHistory> getSensorHistory(String sessionId) {
        return sensorHistoryRepository.findBySessionIdOrderByRecordedAtAsc(sessionId);
    }

    // ---- Decision Logic ----

    private String determineIrrigation(double moisture) {
        if (moisture < 30) {
            return "IMMEDIATE IRRIGATION REQUIRED — Soil moisture critically low. Irrigate with 40-50mm water immediately.";
        } else if (moisture < 50) {
            return "IRRIGATION RECOMMENDED — Moisture below optimal. Schedule irrigation of 20-30mm within 24 hours.";
        } else if (moisture < 70) {
            return "NO IRRIGATION NEEDED — Soil moisture is at optimal level. Monitor daily.";
        } else {
            return "HALT IRRIGATION — Soil moisture is high. Risk of waterlogging and root rot. Ensure proper drainage.";
        }
    }

    private String determineCrop(String soilType, double temperature) {
        String soil = soilType.toLowerCase().trim();

        if (soil.contains("clay")) {
            if (temperature >= 20 && temperature <= 35) {
                return "Rice, Wheat, Sugarcane — Clay soil retains moisture well, suitable for water-intensive crops.";
            } else if (temperature < 20) {
                return "Wheat, Barley, Mustard — Cool conditions with clay are ideal for winter cereals.";
            } else {
                return "Cotton, Sorghum — Heat-tolerant crops perform well in clay at high temperatures.";
            }
        } else if (soil.contains("sandy")) {
            if (temperature >= 25 && temperature <= 40) {
                return "Groundnut, Watermelon, Cowpea — Sandy soil with warm temperatures favors root crops and legumes.";
            } else if (temperature < 25) {
                return "Carrot, Radish, Potato — Sandy loam in cooler temps is excellent for root vegetables.";
            } else {
                return "Millets, Sorghum — Drought-tolerant crops best for hot, sandy conditions.";
            }
        } else if (soil.contains("loam") || soil.contains("silt")) {
            if (temperature >= 15 && temperature <= 30) {
                return "Maize, Soybean, Tomato, Potato — Loamy soil is the most versatile for a wide range of crops.";
            } else if (temperature > 30) {
                return "Sunflower, Sorghum, Groundnut — Heat-tolerant crops thrive in loam at elevated temperatures.";
            } else {
                return "Peas, Spinach, Cabbage — Cool-season vegetables flourish in loamy soil.";
            }
        } else if (soil.contains("red") || soil.contains("laterite")) {
            if (temperature >= 20 && temperature <= 38) {
                return "Coffee, Tea, Groundnut, Millet — Red soils suit tropical crops with adequate fertilization.";
            } else {
                return "Groundnut, Millets, Pulses — Hardy crops resilient to red soil's low organic matter.";
            }
        } else if (soil.contains("black") || soil.contains("regur")) {
            if (temperature >= 20 && temperature <= 35) {
                return "Cotton, Soybean, Sunflower, Jowar — Black cotton soils are mineral-rich, ideal for these crops.";
            } else {
                return "Wheat, Chickpea — Cool-season legumes and cereals do well in black soils.";
            }
        } else {
            return "Maize, Soybean, Vegetables — General recommendation for unspecified soil type.";
        }
    }

    private String determineFertilizer(String soilType, double moisture) {
        String soil = soilType.toLowerCase().trim();

        String base;
        if (soil.contains("clay")) {
            base = "NPK 10-26-26 (Phosphorus-rich for clay). Apply 120 kg/ha. Clay soils need phosphorus to prevent nutrient lockup.";
        } else if (soil.contains("sandy")) {
            base = "NPK 20-20-20 (Balanced) + Organic compost 5 tons/ha. Sandy soils lose nutrients fast — split application recommended.";
        } else if (soil.contains("loam") || soil.contains("silt")) {
            base = "NPK 14-14-14 (Balanced blend). Apply 100 kg/ha. Supplement with micronutrients (Zinc, Boron) for optimal yield.";
        } else if (soil.contains("red") || soil.contains("laterite")) {
            base = "NPK 17-17-17 + Lime application to correct acidity. Red soils are iron-rich but often acidic; liming essential.";
        } else if (soil.contains("black") || soil.contains("regur")) {
            base = "NPK 12-32-16 (Potassium-rich). Apply 80 kg/ha. Black soils retain potassium poorly during heavy rains.";
        } else {
            base = "NPK 15-15-15 (General balanced fertilizer). Apply 100 kg/ha as a starting point.";
        }

        if (moisture < 30) {
            return base + " WARNING: Apply fertilizer only after irrigation — dry soil reduces nutrient absorption.";
        } else if (moisture > 75) {
            return base + " CAUTION: Waterlogged conditions may cause nitrogen leaching. Delay application until drainage improves.";
        }
        return base;
    }

    private String determineAlertLevel(double moisture, double humidity) {
        if (moisture < 35 || moisture > 85) {
            return "WARNING";
        } else if (humidity > 85) {
            return "CAUTION";
        } else {
            return "NORMAL";
        }
    }

    private String generateExplanation(FarmDataRequest req, String irrigation, String crop, String fertilizer) {
        StringBuilder sb = new StringBuilder();
        sb.append("Analysis based on: ")
          .append(req.getSoilType()).append(" soil, ")
          .append(req.getMoisture()).append("% moisture, ")
          .append(req.getTemperature()).append("°C temperature, ")
          .append(req.getHumidity()).append("% humidity. ");

        if (req.getMoisture() < 30) {
            sb.append("Critical moisture deficit detected — immediate water intervention needed. ");
        } else if (req.getMoisture() > 70) {
            sb.append("Excess soil moisture detected — drainage improvement advised. ");
        } else {
            sb.append("Moisture levels within acceptable range. ");
        }

        if (req.getTemperature() > 40) {
            sb.append("Extreme heat stress conditions — consider shade nets and increased irrigation frequency. ");
        } else if (req.getTemperature() < 5) {
            sb.append("Near-freezing temperatures — protect crops with mulching or frost covers. ");
        }

        if (req.getHumidity() > 80) {
            sb.append("High humidity increases risk of fungal diseases — monitor crops closely for blight or rust. ");
        }

        sb.append("All recommendations are AI-generated based on agronomic best practices.");
        return sb.toString();
    }
}

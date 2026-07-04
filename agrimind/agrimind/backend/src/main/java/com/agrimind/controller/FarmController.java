package com.agrimind.controller;

import com.agrimind.dto.FarmDataRequest;
import com.agrimind.dto.PredictionResponse;
import com.agrimind.model.FarmData;
import com.agrimind.service.PredictionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/farm")
@CrossOrigin(origins = "*")
public class FarmController {

    private static final Logger log = Logger.getLogger(FarmController.class.getName());

    private final PredictionService predictionService;

    public FarmController(PredictionService predictionService) {
        this.predictionService = predictionService;
    }

    /**
     * Generate prediction only (no save)
     */
    @PostMapping("/predict")
    public ResponseEntity<PredictionResponse> predict(@Valid @RequestBody FarmDataRequest request) {
        log.info("Received prediction request for session: " + request.getSessionId());
        PredictionResponse response = predictionService.generatePrediction(request);
        return ResponseEntity.ok(response);
    }

    /**
     * Generate prediction AND save to database
     */
    @PostMapping("/save")
    public ResponseEntity<Map<String, Object>> saveAndPredict(@Valid @RequestBody FarmDataRequest request) {
        log.info("Received save+predict request for session: " + request.getSessionId());

        PredictionResponse prediction = predictionService.generatePrediction(request);
        FarmData saved = predictionService.saveFarmData(request, prediction);

        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("message", "Data saved and prediction generated");
        result.put("id", saved.getId());
        result.put("prediction", prediction);
        result.put("savedAt", saved.getCreatedAt());

        return ResponseEntity.ok(result);
    }

    /**
     * Get history by session ID
     */
    @GetMapping("/history/{sessionId}")
    public ResponseEntity<List<FarmData>> getHistory(@PathVariable String sessionId) {
        log.info("Fetching history for session: " + sessionId);
        List<FarmData> history = predictionService.getHistory(sessionId);
        return ResponseEntity.ok(history);
    }

    /**
     * Health check endpoint
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> status = new HashMap<>();
        status.put("status", "UP");
        status.put("service", "AgriMind Backend");
        status.put("timestamp", LocalDateTime.now().toString());
        status.put("version", "1.0.0");
        return ResponseEntity.ok(status);
    }
}

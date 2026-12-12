package com.soilmates.app.model

enum class UserRole(val label: String) {
    CONSUMER("Consumer / Buyer"),
    FARMER("Kisan / Farmer"),
    VENDOR("Mandi Vendor / B2B"),
    ADMIN("Admin / APMC")
}

enum class ProductCategory(val label: String, val emoji: String) {
    ALL("All Produce", "🌾"),
    VEGETABLES("Vegetables", "🥬"),
    FRUITS("Fruits", "🍎"),
    GRAINS("Grains & Pulses", "🌾"),
    DAIRY("A2 Farm Dairy", "🥛"),
    MATERIALS("Farm Inputs", "🌱")
}

data class ProduceItem(
    val id: String,
    val name: String,
    val category: ProductCategory,
    val emoji: String,
    val farmName: String,
    val location: String,
    val pricePerKg: Double,
    val unit: String = "kg",
    val availableKg: Double,
    val rating: Double = 4.8,
    val reviewsCount: Int = 120,
    val isFreshToday: Boolean = true,
    val isOrganic: Boolean = false,
    val discountPercent: Int = 0,
    val deliveryHours: Int = 2,
    val farmerAadhaarVerified: Boolean = true,
    val harvestTime: String = "Today 5:30 AM",
    val grade: String = "Grade A",
    val description: String,
    val imageRes: Int,
    val batchNumber: String = "SM-IND-2026-B81",
    val chemicalResiduePpm: Double = 0.01
)

data class MandiPriceItem(
    val id: String,
    val crop: String,
    val emoji: String,
    val category: String,
    val unit: String = "qtl",
    val price: Double,
    val changePercent: Double,
    val isUp: Boolean,
    val trendNote: String,
    val mandi: String,
    val demandStatus: String // HIGH, STABLE, LOW
)

data class CartItem(
    val produce: ProduceItem,
    val quantity: Int
)

data class OrderTrackingStep(
    val title: String,
    val description: String,
    val timestamp: String,
    val isDone: Boolean,
    val isCurrent: Boolean
)

data class OrderItem(
    val id: String,
    val orderNumber: String,
    val dateStr: String,
    val status: String, // "in_transit", "delivered", "processing"
    val statusLabel: String,
    val itemsSummary: String,
    val totalAmount: Double,
    val eta: String,
    val riderName: String,
    val riderPhone: String,
    val coldChainTemp: String = "4.2°C",
    val blockchainOriginVerified: Boolean = true,
    val blockchainQualityCertified: Boolean = true,
    val blockchainColdChainMaintained: Boolean = true,
    val steps: List<OrderTrackingStep> = emptyList()
)

data class CropDiagnosis(
    val id: String,
    val cropName: String,
    val diseaseName: String,
    val scientificName: String,
    val severity: String, // High, Medium, Low
    val confidence: Int,
    val urgencyDays: String,
    val symptoms: List<String>,
    val organicRemedies: List<String>,
    val chemicalRemedies: List<String>,
    val recommendedMedicine: String,
    val recommendedDosage: String,
    val hindiNarration: String,
    val englishNarration: String,
    val sampleImageRes: Int? = null
)

data class FarmerDispatchOrder(
    val id: String,
    val batchNumber: String,
    val cropName: String,
    val emoji: String,
    val quantityKg: Double,
    val crateCount: Int,
    val totalPayout: Double,
    val buyerName: String,
    val destinationCity: String,
    val handoverOtp: String,
    val isOtpVerified: Boolean = false,
    val riderName: String,
    val riderPhone: String,
    val riderStatus: String,
    val etaMinutes: Int
)

data class SupportedLanguage(
    val code: String,
    val name: String,
    val nativeName: String
)

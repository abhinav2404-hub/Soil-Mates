package com.soilmates.app.data

import com.soilmates.app.R
import com.soilmates.app.model.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

object AgriRepository {

    val supportedLanguages = listOf(
        SupportedLanguage("hi", "Hindi", "हिन्दी"),
        SupportedLanguage("en", "English", "English"),
        SupportedLanguage("mr", "Marathi", "मराठी"),
        SupportedLanguage("ta", "Tamil", "தமிழ்"),
        SupportedLanguage("te", "Telugu", "తెలుగు"),
        SupportedLanguage("bn", "Bengali", "বাংলা"),
        SupportedLanguage("gu", "Gujarati", "ગુજરાતી"),
        SupportedLanguage("pa", "Punjabi", "ਪੰਜਾਬੀ"),
        SupportedLanguage("kn", "Kannada", "ಕನ್ನಡ"),
        SupportedLanguage("ml", "Malayalam", "മലയാളം"),
        SupportedLanguage("or", "Odia", "ଓଡ଼ିଆ"),
        SupportedLanguage("as", "Assamese", "অসমীয়া"),
        SupportedLanguage("ur", "Urdu", "اردو"),
        SupportedLanguage("ne", "Nepali", "नेपाली"),
        SupportedLanguage("sa", "Sanskrit", "संस्कृतम्")
    )

    private val initialProduce = listOf(
        ProduceItem(
            id = "prod-1",
            name = "Desi Vine Tomatoes",
            category = ProductCategory.VEGETABLES,
            emoji = "🍅",
            farmName = "Ramesh Patel Organic Farm",
            location = "Sonpur, Vidisha, MP",
            pricePerKg = 32.0,
            unit = "kg",
            availableKg = 180.0,
            rating = 4.9,
            reviewsCount = 234,
            isFreshToday = true,
            isOrganic = true,
            discountPercent = 10,
            deliveryHours = 2,
            farmerAadhaarVerified = true,
            harvestTime = "Today 5:00 AM",
            grade = "Grade A",
            description = "Naturally ripened heirloom desi tomatoes rich in lycopene. Picked at dawn with zero cold storage delays.",
            imageRes = R.drawable.img_tomato,
            batchNumber = "SM-MP-TOM-092",
            chemicalResiduePpm = 0.00
        ),
        ProduceItem(
            id = "prod-2",
            name = "Palak Spinach Bunch",
            category = ProductCategory.VEGETABLES,
            emoji = "🥬",
            farmName = "Sunita Devi Kisan",
            location = "Berasia Road, Bhopal, MP",
            pricePerKg = 18.0,
            unit = "bunch",
            availableKg = 95.0,
            rating = 4.8,
            reviewsCount = 118,
            isFreshToday = true,
            isOrganic = true,
            discountPercent = 0,
            deliveryHours = 2,
            farmerAadhaarVerified = true,
            harvestTime = "Today 6:00 AM",
            grade = "Grade A",
            description = "Certified organic tender spinach leaves grown with bio-compost and vermiculture irrigation.",
            imageRes = R.drawable.img_spinach,
            batchNumber = "SM-MP-SPN-104",
            chemicalResiduePpm = 0.00
        ),
        ProduceItem(
            id = "prod-3",
            name = "Fresh Chandramukhi Potatoes",
            category = ProductCategory.VEGETABLES,
            emoji = "🥔",
            farmName = "Vijay Kumar Farm",
            location = "Sehore Mandi Belt, MP",
            pricePerKg = 24.0,
            unit = "kg",
            availableKg = 450.0,
            rating = 4.7,
            reviewsCount = 310,
            isFreshToday = true,
            isOrganic = false,
            discountPercent = 15,
            deliveryHours = 3,
            farmerAadhaarVerified = true,
            harvestTime = "Yesterday 4:00 PM",
            grade = "Grade A",
            description = "Direct farmgate harvested low-sugar Chandramukhi potatoes, ideal for everyday cooking and chips.",
            imageRes = R.drawable.img_potato,
            batchNumber = "SM-MP-POT-331",
            chemicalResiduePpm = 0.02
        ),
        ProduceItem(
            id = "prod-4",
            name = "Sharbati Golden Wheat (Grain)",
            category = ProductCategory.GRAINS,
            emoji = "🌾",
            farmName = "Gurpreet Singh Krishi Farm",
            location = "Hoshangabad Narmada Belt, MP",
            pricePerKg = 48.0,
            unit = "kg",
            availableKg = 1200.0,
            rating = 5.0,
            reviewsCount = 540,
            isFreshToday = false,
            isOrganic = true,
            discountPercent = 5,
            deliveryHours = 4,
            farmerAadhaarVerified = true,
            harvestTime = "Season Harvest",
            grade = "Grade A+",
            description = "GI-tagged authentic MP Sharbati wheat. Sun-dried grains with golden luster and high protein content for soft rotis.",
            imageRes = R.drawable.img_wheat,
            batchNumber = "SM-MP-WHT-882",
            chemicalResiduePpm = 0.00
        ),
        ProduceItem(
            id = "prod-5",
            name = "Pure Gir Cow A2 Milk",
            category = ProductCategory.DAIRY,
            emoji = "🥛",
            farmName = "Gau Seva Gaushala Farm",
            location = "Ujjain Road, Indore, MP",
            pricePerKg = 72.0,
            unit = "L",
            availableKg = 120.0,
            rating = 4.9,
            reviewsCount = 422,
            isFreshToday = true,
            isOrganic = true,
            discountPercent = 0,
            deliveryHours = 1,
            farmerAadhaarVerified = true,
            harvestTime = "Today 4:30 AM",
            grade = "Grade A+",
            description = "Raw chilled whole A2 beta-casein milk from grass-fed indigenous Gir cows. Bottled within 60 mins of milking.",
            imageRes = R.drawable.img_milk,
            batchNumber = "SM-IND-MLK-007",
            chemicalResiduePpm = 0.00
        ),
        ProduceItem(
            id = "prod-6",
            name = "Nashik Red Onions (Kanda)",
            category = ProductCategory.VEGETABLES,
            emoji = "🧅",
            farmName = "Bhaurao Patil Agro",
            location = "Lasalgaon, Nashik, MH",
            pricePerKg = 28.0,
            unit = "kg",
            availableKg = 600.0,
            rating = 4.8,
            reviewsCount = 189,
            isFreshToday = true,
            isOrganic = false,
            discountPercent = 12,
            deliveryHours = 3,
            farmerAadhaarVerified = true,
            harvestTime = "Yesterday 11:00 AM",
            grade = "Grade A",
            description = "Pungent, long-shelf-life medium red onions sorted directly at Lasalgaon farmgate.",
            imageRes = R.drawable.img_onion,
            batchNumber = "SM-MH-ONI-551",
            chemicalResiduePpm = 0.01
        ),
        ProduceItem(
            id = "prod-7",
            name = "Bio-Organic Vermicompost",
            category = ProductCategory.MATERIALS,
            emoji = "🌱",
            farmName = "Kisan Vikas Agro Kendra",
            location = "Raisen, MP",
            pricePerKg = 14.0,
            unit = "kg",
            availableKg = 800.0,
            rating = 4.9,
            reviewsCount = 98,
            isFreshToday = false,
            isOrganic = true,
            discountPercent = 20,
            deliveryHours = 6,
            farmerAadhaarVerified = true,
            harvestTime = "Aged 45 Days",
            grade = "Grade A",
            description = "100% pure earthworm castings enriched with neem cake powder, Trichoderma, and nitrogen-fixing bio-bacteria.",
            imageRes = R.drawable.img_farm_inputs,
            batchNumber = "SM-MP-BIO-112",
            chemicalResiduePpm = 0.00
        )
    )

    private val _products = MutableStateFlow(initialProduce)
    val products: StateFlow<List<ProduceItem>> = _products.asStateFlow()

    private val initialMandiRates = listOf(
        MandiPriceItem("m-1", "Tomato (Hybrid)", "🍅", "Vegetables", "qtl", 2850.0, 4.2, true, "Strong festive demand across wholesale mandis", "Azadpur APMC, Delhi", "HIGH"),
        MandiPriceItem("m-2", "Wheat (Sharbati)", "🌾", "Grains", "qtl", 3420.0, 1.8, true, "Government MSP procurement stable", "Bhopal Mandi, MP", "STABLE"),
        MandiPriceItem("m-3", "Onion (Nashik Red)", "🧅", "Vegetables", "qtl", 2200.0, -3.5, false, "Fresh Rabi arrivals increasing in market", "Lasalgaon Mandi, MH", "STABLE"),
        MandiPriceItem("m-4", "Potato (Chandramukhi)", "🥔", "Vegetables", "qtl", 1680.0, 2.1, true, "Cold storage dispatch rate steady", "Agra Mandi, UP", "HIGH"),
        MandiPriceItem("m-5", "Soybean (Yellow)", "🌱", "Oilseeds", "qtl", 4650.0, 3.7, true, "Crushing mill inquiries elevated", "Indore Mandi, MP", "HIGH"),
        MandiPriceItem("m-6", "Mustard Seed", "🌼", "Oilseeds", "qtl", 5350.0, -1.2, false, "Mustard oil refinery inventories sufficient", "Jaipur Mandi, RJ", "STABLE")
    )
    val mandiRates: List<MandiPriceItem> = initialMandiRates

    private val initialOrders = listOf(
        OrderItem(
            id = "ord-1",
            orderNumber = "SM-ORD-8821",
            dateStr = "Today, 10:15 AM",
            status = "in_transit",
            statusLabel = "Cold Chain in Transit",
            itemsSummary = "2x Desi Vine Tomatoes (kg), 3x Palak Spinach (bunch)",
            totalAmount = 118.0,
            eta = "35 mins",
            riderName = "Vikram Sen",
            riderPhone = "+91 98261 44320",
            coldChainTemp = "4.2°C (Optimal)",
            blockchainOriginVerified = true,
            blockchainQualityCertified = true,
            blockchainColdChainMaintained = true,
            steps = listOf(
                OrderTrackingStep("Order Confirmed & Escrow Funded", "Smart contract escrow locked #0x8b3f", "10:15 AM", isDone = true, isCurrent = false),
                OrderTrackingStep("Farmgate Harvest & Inspection", "Ramesh Patel Farm, Vidisha (Aadhaar Verified)", "10:30 AM", isDone = true, isCurrent = false),
                OrderTrackingStep("Cold Chain Dispatched", "IoT Sensor #SM-S4 Temp 4.2°C", "10:48 AM", isDone = true, isCurrent = true),
                OrderTrackingStep("Doorstep Delivery & OTP Release", "Delivery partner Vikram Sen en-route", "ETA 11:25 AM", isDone = false, isCurrent = false)
            )
        ),
        OrderItem(
            id = "ord-2",
            orderNumber = "SM-ORD-7619",
            dateStr = "Yesterday, 3:40 PM",
            status = "delivered",
            statusLabel = "Delivered to Doorstep",
            itemsSummary = "1x Sharbati Golden Wheat (10kg bag), 2x Gir Cow A2 Milk (L)",
            totalAmount = 624.0,
            eta = "Delivered",
            riderName = "Anil Mewada",
            riderPhone = "+91 94250 88129",
            coldChainTemp = "3.8°C",
            blockchainOriginVerified = true,
            blockchainQualityCertified = true,
            blockchainColdChainMaintained = true,
            steps = listOf(
                OrderTrackingStep("Order Confirmed & Escrow Funded", "Payment verified via UPI", "3:40 PM", isDone = true, isCurrent = false),
                OrderTrackingStep("Farmgate Handover Completed", "OTP verified at farmgate", "4:15 PM", isDone = true, isCurrent = false),
                OrderTrackingStep("Delivered Successfully", "Customer received items with digital receipt", "5:20 PM", isDone = true, isCurrent = false)
            )
        )
    )

    private val _orders = MutableStateFlow(initialOrders)
    val orders: StateFlow<List<OrderItem>> = _orders.asStateFlow()

    private val initialDispatches = listOf(
        FarmerDispatchOrder(
            id = "disp-101",
            batchNumber = "SM-DISP-098",
            cropName = "Desi Vine Tomatoes",
            emoji = "🍅",
            quantityKg = 250.0,
            crateCount = 10,
            totalPayout = 8000.0,
            buyerName = "Bhopal Fresh Mart (Wholesale)",
            destinationCity = "Bhopal Hub, MP",
            handoverOtp = "4819",
            isOtpVerified = false,
            riderName = "Rajesh Verma",
            riderPhone = "+91 98931 77241",
            riderStatus = "En route to Farmgate (2.4 km away)",
            etaMinutes = 8
        ),
        FarmerDispatchOrder(
            id = "disp-102",
            batchNumber = "SM-DISP-099",
            cropName = "Palak Spinach Bunches",
            emoji = "🥬",
            quantityKg = 120.0,
            crateCount = 6,
            totalPayout = 2160.0,
            buyerName = "Organic Soul Consumer Cooperative",
            destinationCity = "Indore Express Terminal",
            handoverOtp = "9204",
            isOtpVerified = true,
            riderName = "Deepak Patel",
            riderPhone = "+91 97520 11984",
            riderStatus = "Picked up from Farmgate. Escrow released to UPI.",
            etaMinutes = 0
        )
    )

    private val _farmerDispatches = MutableStateFlow(initialDispatches)
    val farmerDispatches: StateFlow<List<FarmerDispatchOrder>> = _farmerDispatches.asStateFlow()

    val cropDiagnoses = listOf(
        CropDiagnosis(
            id = "diag-1",
            cropName = "Tomato (Solanum lycopersicum)",
            diseaseName = "Early Blight (Alternaria solani)",
            scientificName = "Alternaria solani",
            severity = "Medium",
            confidence = 94,
            urgencyDays = "Treat within 48 hours to avoid defoliation",
            symptoms = listOf(
                "Concentric dark brown rings ('target spots') on lower leaves",
                "Yellow chlorotic halo surrounding necrotic lesions",
                "Premature drying and shedding of foliage"
            ),
            organicRemedies = listOf(
                "Spray Trichoderma viride bio-fungicide (5g per Liter of water)",
                "Neem oil cold-pressed emulsion (5ml/L + 1ml liquid soap) every 5 days",
                "Remove and burn severely infected lower leaves"
            ),
            chemicalRemedies = listOf(
                "Mancozeb 75% WP @ 2.5g/L water",
                "Chlorothalonil 75% WP @ 2g/L water during humid mornings"
            ),
            recommendedMedicine = "Trichoderma Bio-Shield + Mancozeb Combo",
            recommendedDosage = "2.5 gm / Liter of clean water",
            hindiNarration = "आपके टमाटर में अगेती झुलसा (अर्ली ब्लाइट) के लक्षण हैं। पत्तियों पर गहरे भूरे रंग के गोल छल्ले दिख रहे हैं। तुरंत नीम तेल या मैंकोज़ेब 2.5 ग्राम प्रति लीटर पानी का छिड़काव करें।",
            englishNarration = "Early Blight fungus detected on tomato leaves with 94% diagnostic confidence. Spray biological Trichoderma or Mancozeb fungicide within 48 hours to protect healthy foliage.",
            sampleImageRes = R.drawable.img_crop_doctor
        ),
        CropDiagnosis(
            id = "diag-2",
            cropName = "Wheat (Triticum aestivum)",
            diseaseName = "Yellow Rust / Stripe Rust (Puccinia striiformis)",
            scientificName = "Puccinia striiformis f. sp. tritici",
            severity = "High",
            confidence = 96,
            urgencyDays = "Immediate action needed within 24 hours",
            symptoms = listOf(
                "Bright yellow to orange pustules arranged in linear stripes on leaf blades",
                "Yellow powder rubs off on fingers when touched",
                "Leaf shriveling leading to stunted spikelet grain filling"
            ),
            organicRemedies = listOf(
                "Sour buttermilk (Chhach) fermented with copper plate @ 50ml/L",
                "Pseudomonas fluorescens biological culture spray"
            ),
            chemicalRemedies = listOf(
                "Propiconazole 25% EC (Tilt) @ 1ml/L water immediately",
                "Tebuconazole 25.9% EC @ 1ml/L water"
            ),
            recommendedMedicine = "Propiconazole 25% EC (Tilt)",
            recommendedDosage = "1 ml / Liter water (approx. 200 ml per acre)",
            hindiNarration = "गेहूं में पीला रतुआ (येलो रस्ट) का प्रकोप है। पत्तियों पर पीली धारियां और पाउडर बन रहा है। फसल बचाने के लिए तुरंत प्रोपिकोनाज़ोल 1 मिली प्रति लीटर का छिड़काव करें।",
            englishNarration = "Yellow Stripe Rust detected on wheat. Spores are actively spreading. Promptly apply Propiconazole 25% EC at 1ml per liter to safeguard yield.",
            sampleImageRes = R.drawable.img_wheat
        )
    )

    private val _cart = MutableStateFlow<List<CartItem>>(emptyList())
    val cart: StateFlow<List<CartItem>> = _cart.asStateFlow()

    init {
        // Pre-fill cart with couple items for great first launch experience
        _cart.value = listOf(
            CartItem(initialProduce[0], 2),
            CartItem(initialProduce[1], 3)
        )
    }

    fun addToCart(produce: ProduceItem, quantity: Int = 1) {
        _cart.update { current ->
            val existing = current.find { it.produce.id == produce.id }
            if (existing != null) {
                current.map {
                    if (it.produce.id == produce.id) it.copy(quantity = it.quantity + quantity) else it
                }
            } else {
                current + CartItem(produce, quantity)
            }
        }
    }

    fun updateCartQuantity(produceId: String, delta: Int) {
        _cart.update { current ->
            current.mapNotNull { item ->
                if (item.produce.id == produceId) {
                    val newQty = item.quantity + delta
                    if (newQty > 0) item.copy(quantity = newQty) else null
                } else item
            }
        }
    }

    fun clearCart() {
        _cart.value = emptyList()
    }

    fun placeOrder(paymentMethod: String, address: String): OrderItem {
        val currentItems = _cart.value
        val total = currentItems.sumOf { it.produce.pricePerKg * it.quantity }
        val summary = currentItems.joinToString(", ") { "${it.quantity}x ${it.produce.name}" }
        val newOrder = OrderItem(
            id = "ord-${System.currentTimeMillis() % 10000}",
            orderNumber = "SM-ORD-${(1000..9999).random()}",
            dateStr = "Just now",
            status = "in_transit",
            statusLabel = "Farmgate Dispatch Initiated",
            itemsSummary = if (summary.isNotEmpty()) summary else "Assorted Farm Harvest",
            totalAmount = total + 25.0, // items + flat delivery
            eta = "40 mins",
            riderName = "Kailash Sharma",
            riderPhone = "+91 98270 33419",
            coldChainTemp = "4.0°C",
            steps = listOf(
                OrderTrackingStep("Order Confirmed & Escrow Locked", "Payment mode: $paymentMethod", "Just now", isDone = true, isCurrent = false),
                OrderTrackingStep("Produce Inspected at Farmgate", "Aadhaar verified harvest batch assigned", "In progress", isDone = true, isCurrent = true),
                OrderTrackingStep("Cold Chain Delivery Partner En Route", "IoT sensor monitoring temperature", "ETA 40m", isDone = false, isCurrent = false)
            )
        )
        _orders.update { listOf(newOrder) + it }
        clearCart()
        return newOrder
    }

    fun verifyDispatchOtp(dispatchId: String, enteredOtp: String): Boolean {
        val item = _farmerDispatches.value.find { it.id == dispatchId } ?: return false
        if (item.handoverOtp == enteredOtp.trim()) {
            _farmerDispatches.update { list ->
                list.map {
                    if (it.id == dispatchId) it.copy(
                        isOtpVerified = true,
                        riderStatus = "OTP Verified at farmgate! Escrow ₹${it.totalPayout.toInt()} released to UPI."
                    ) else it
                }
            }
            return true
        }
        return false
    }

    fun addFarmerProduce(
        name: String,
        category: ProductCategory,
        pricePerKg: Double,
        quantityKg: Double,
        farmName: String,
        location: String,
        grade: String
    ) {
        val newProduce = ProduceItem(
            id = "prod-${System.currentTimeMillis()}",
            name = name,
            category = category,
            emoji = category.emoji,
            farmName = farmName.ifBlank { "Kisan Certified Farm" },
            location = location.ifBlank { "Madhya Pradesh" },
            pricePerKg = pricePerKg,
            unit = "kg",
            availableKg = quantityKg,
            rating = 5.0,
            reviewsCount = 1,
            isFreshToday = true,
            isOrganic = true,
            discountPercent = 0,
            deliveryHours = 2,
            farmerAadhaarVerified = true,
            harvestTime = "Today Just Harvested",
            grade = grade,
            description = "Freshly harvested produce listed directly by the farmer via Soil Mates Kisan Portal.",
            imageRes = when (category) {
                ProductCategory.VEGETABLES -> R.drawable.img_tomato
                ProductCategory.GRAINS -> R.drawable.img_wheat
                ProductCategory.DAIRY -> R.drawable.img_milk
                ProductCategory.MATERIALS -> R.drawable.img_farm_inputs
                else -> R.drawable.img_spinach
            },
            batchNumber = "SM-K-${(100..999).random()}"
        )
        _products.update { listOf(newProduce) + it }
    }
}

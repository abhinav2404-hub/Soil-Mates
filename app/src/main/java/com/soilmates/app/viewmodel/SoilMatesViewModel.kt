package com.soilmates.app.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.soilmates.app.data.AgriRepository
import com.soilmates.app.model.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class AppScreen {
    HOME,
    MARKET,
    AI_DOCTOR,
    DIAGNOSIS_RESULT,
    FARMER_HUB,
    CART,
    ORDER_TRACKING,
    PRODUCT_DETAIL,
    PROFILE
}

data class UiState(
    val currentScreen: AppScreen = AppScreen.HOME,
    val userRole: UserRole = UserRole.CONSUMER,
    val selectedCategory: ProductCategory = ProductCategory.ALL,
    val searchQuery: String = "",
    val selectedProduce: ProduceItem? = null,
    val selectedOrder: OrderItem? = null,
    val currentDiagnosis: CropDiagnosis = AgriRepository.cropDiagnoses.first(),
    val isAnalyzingCrop: Boolean = false,
    val currentLanguage: SupportedLanguage = AgriRepository.supportedLanguages[1], // English default
    val toastMessage: String? = null,
    val showTraceabilitySheet: Boolean = false,
    val showAddProduceDialog: Boolean = false,
    val showYieldCalculatorDialog: Boolean = false,
    val showLanguageDialog: Boolean = false,
    val showCheckoutSheet: Boolean = false
)

class SoilMatesViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(UiState())
    val uiState: StateFlow<UiState> = _uiState.asStateFlow()

    val products = AgriRepository.products
    val mandiRates = AgriRepository.mandiRates
    val orders = AgriRepository.orders
    val farmerDispatches = AgriRepository.farmerDispatches
    val cart = AgriRepository.cart

    init {
        _uiState.update {
            it.copy(
                selectedProduce = AgriRepository.products.value.firstOrNull(),
                selectedOrder = AgriRepository.orders.value.firstOrNull()
            )
        }
    }

    fun navigateTo(screen: AppScreen) {
        _uiState.update { it.copy(currentScreen = screen) }
    }

    fun setUserRole(role: UserRole) {
        _uiState.update {
            it.copy(
                userRole = role,
                currentScreen = when (role) {
                    UserRole.FARMER -> AppScreen.FARMER_HUB
                    UserRole.VENDOR -> AppScreen.MARKET
                    UserRole.ADMIN -> AppScreen.FARMER_HUB
                    UserRole.CONSUMER -> AppScreen.HOME
                }
            )
        }
        showToast("Switched role to ${role.label}")
    }

    fun selectCategory(category: ProductCategory) {
        _uiState.update { it.copy(selectedCategory = category) }
    }

    fun setSearchQuery(query: String) {
        _uiState.update { it.copy(searchQuery = query) }
    }

    fun openProductDetail(produce: ProduceItem) {
        _uiState.update {
            it.copy(
                selectedProduce = produce,
                currentScreen = AppScreen.PRODUCT_DETAIL
            )
        }
    }

    fun openOrderTracking(order: OrderItem) {
        _uiState.update {
            it.copy(
                selectedOrder = order,
                currentScreen = AppScreen.ORDER_TRACKING
            )
        }
    }

    fun openDiagnosis(diagnosis: CropDiagnosis) {
        _uiState.update {
            it.copy(
                currentDiagnosis = diagnosis,
                currentScreen = AppScreen.DIAGNOSIS_RESULT
            )
        }
    }

    fun simulateAiScan(diagnosisIndex: Int = 0) {
        viewModelScope.launch {
            _uiState.update { it.copy(isAnalyzingCrop = true) }
            delay(1200) // realistic AI inference delay
            val selected = AgriRepository.cropDiagnoses.getOrElse(diagnosisIndex) { AgriRepository.cropDiagnoses.first() }
            _uiState.update {
                it.copy(
                    isAnalyzingCrop = false,
                    currentDiagnosis = selected,
                    currentScreen = AppScreen.DIAGNOSIS_RESULT
                )
            }
            showToast("AI Diagnosis completed: ${selected.diseaseName}")
        }
    }

    fun addToCart(produce: ProduceItem, quantity: Int = 1) {
        AgriRepository.addToCart(produce, quantity)
        showToast("Added ${produce.name} to cart")
    }

    fun updateCartQuantity(produceId: String, delta: Int) {
        AgriRepository.updateCartQuantity(produceId, delta)
    }

    fun checkout(paymentMethod: String, address: String) {
        val newOrder = AgriRepository.placeOrder(paymentMethod, address)
        _uiState.update {
            it.copy(
                selectedOrder = newOrder,
                currentScreen = AppScreen.ORDER_TRACKING,
                showCheckoutSheet = false
            )
        }
        showToast("Order #${newOrder.orderNumber} placed via $paymentMethod!")
    }

    fun verifyHandoverOtp(dispatchId: String, otp: String) {
        val success = AgriRepository.verifyDispatchOtp(dispatchId, otp)
        if (success) {
            showToast("Farmgate OTP Verified! Payout released to UPI.")
        } else {
            showToast("Invalid OTP code. Please verify with delivery partner.")
        }
    }

    fun listNewHarvest(
        name: String,
        category: ProductCategory,
        pricePerKg: Double,
        quantityKg: Double,
        farmName: String,
        location: String,
        grade: String
    ) {
        AgriRepository.addFarmerProduce(name, category, pricePerKg, quantityKg, farmName, location, grade)
        _uiState.update { it.copy(showAddProduceDialog = false) }
        showToast("Listed $name successfully at ₹$pricePerKg/kg!")
    }

    fun setLanguage(lang: SupportedLanguage) {
        _uiState.update { it.copy(currentLanguage = lang, showLanguageDialog = false) }
        showToast("Language changed to ${lang.name} (${lang.nativeName})")
    }

    fun toggleTraceability(show: Boolean) {
        _uiState.update { it.copy(showTraceabilitySheet = show) }
    }

    fun toggleAddProduce(show: Boolean) {
        _uiState.update { it.copy(showAddProduceDialog = show) }
    }

    fun toggleYieldCalculator(show: Boolean) {
        _uiState.update { it.copy(showYieldCalculatorDialog = show) }
    }

    fun toggleLanguageDialog(show: Boolean) {
        _uiState.update { it.copy(showLanguageDialog = show) }
    }

    fun toggleCheckout(show: Boolean) {
        _uiState.update { it.copy(showCheckoutSheet = show) }
    }

    fun showToast(message: String) {
        _uiState.update { it.copy(toastMessage = message) }
    }

    fun clearToast() {
        _uiState.update { it.copy(toastMessage = null) }
    }
}

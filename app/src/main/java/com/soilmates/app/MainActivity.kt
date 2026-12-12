package com.soilmates.app

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.soilmates.app.data.AgriRepository
import com.soilmates.app.model.ProduceItem
import com.soilmates.app.model.ProductCategory
import com.soilmates.app.ui.components.*
import com.soilmates.app.ui.screens.*
import com.soilmates.app.ui.theme.SoilMatesTheme
import com.soilmates.app.viewmodel.AppScreen
import com.soilmates.app.viewmodel.SoilMatesViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: SoilMatesViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            SoilMatesTheme {
                val uiState by viewModel.uiState.collectAsStateWithLifecycle()
                val products by viewModel.products.collectAsStateWithLifecycle()
                val cartItems by viewModel.cart.collectAsStateWithLifecycle()
                val orders by viewModel.orders.collectAsStateWithLifecycle()
                val dispatches by viewModel.farmerDispatches.collectAsStateWithLifecycle()

                val snackbarHostState = remember { SnackbarHostState() }

                // Handle Toast messages
                LaunchedEffect(uiState.toastMessage) {
                    uiState.toastMessage?.let { msg ->
                        snackbarHostState.showSnackbar(msg)
                        viewModel.clearToast()
                    }
                }

                // Android Back button handling
                BackHandler(enabled = uiState.currentScreen != AppScreen.HOME) {
                    when (uiState.currentScreen) {
                        AppScreen.PRODUCT_DETAIL -> viewModel.navigateTo(AppScreen.HOME)
                        AppScreen.DIAGNOSIS_RESULT -> viewModel.navigateTo(AppScreen.AI_DOCTOR)
                        AppScreen.CART -> viewModel.navigateTo(AppScreen.HOME)
                        AppScreen.ORDER_TRACKING -> viewModel.navigateTo(AppScreen.HOME)
                        else -> viewModel.navigateTo(AppScreen.HOME)
                    }
                }

                Scaffold(
                    topBar = {
                        SoilMatesTopBar(
                            currentRole = uiState.userRole,
                            cartItemCount = cartItems.sumOf { it.quantity },
                            currentLanguageName = uiState.currentLanguage.name,
                            onRoleClick = { viewModel.navigateTo(AppScreen.PROFILE) },
                            onLanguageClick = { viewModel.toggleLanguageDialog(true) },
                            onCartClick = { viewModel.navigateTo(AppScreen.CART) }
                        )
                    },
                    bottomBar = {
                        SoilMatesBottomNav(
                            currentScreen = uiState.currentScreen,
                            userRole = uiState.userRole,
                            onNavigate = { screen -> viewModel.navigateTo(screen) }
                        )
                    },
                    snackbarHost = { SnackbarHost(snackbarHostState) },
                    modifier = Modifier.fillMaxSize()
                ) { innerPadding ->
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding)
                    ) {
                        when (uiState.currentScreen) {
                            AppScreen.HOME -> HomeScreen(
                                products = products,
                                mandiRates = viewModel.mandiRates,
                                selectedCategory = uiState.selectedCategory,
                                searchQuery = uiState.searchQuery,
                                onCategorySelect = { viewModel.selectCategory(it) },
                                onSearchChange = { viewModel.setSearchQuery(it) },
                                onProduceClick = { viewModel.openProductDetail(it) },
                                onAddToCart = { viewModel.addToCart(it) },
                                onNavigate = { viewModel.navigateTo(it) }
                            )

                            AppScreen.MARKET -> MarketScreen(
                                mandiRates = viewModel.mandiRates
                            )

                            AppScreen.AI_DOCTOR -> AiDoctorScreen(
                                diagnoses = AgriRepository.cropDiagnoses,
                                isAnalyzing = uiState.isAnalyzingCrop,
                                onSimulateScan = { index -> viewModel.simulateAiScan(index) },
                                onViewDiagnosis = { diag -> viewModel.openDiagnosis(diag) }
                            )

                            AppScreen.DIAGNOSIS_RESULT -> DiagnosisResultScreen(
                                diagnosis = uiState.currentDiagnosis,
                                onBack = { viewModel.navigateTo(AppScreen.AI_DOCTOR) },
                                onOrderMedicine = {
                                    val medicineProduce = products.find { it.category == ProductCategory.MATERIALS }
                                        ?: products.first()
                                    viewModel.addToCart(medicineProduce)
                                    viewModel.navigateTo(AppScreen.CART)
                                }
                            )

                            AppScreen.FARMER_HUB -> FarmerHubScreen(
                                dispatches = dispatches,
                                onVerifyOtp = { id, otp -> viewModel.verifyHandoverOtp(id, otp) },
                                onOpenAddProduce = { viewModel.toggleAddProduce(true) },
                                onOpenYieldCalculator = { viewModel.toggleYieldCalculator(true) }
                            )

                            AppScreen.PRODUCT_DETAIL -> {
                                uiState.selectedProduce?.let { produce ->
                                    ProductDetailScreen(
                                        produce = produce,
                                        onBack = { viewModel.navigateTo(AppScreen.HOME) },
                                        onAddToCart = { p, qty ->
                                            viewModel.addToCart(p, qty)
                                            viewModel.navigateTo(AppScreen.CART)
                                        },
                                        onViewTraceability = { viewModel.toggleTraceability(true) }
                                    )
                                } ?: viewModel.navigateTo(AppScreen.HOME)
                            }

                            AppScreen.CART -> CartAndCheckoutScreen(
                                cartItems = cartItems,
                                onUpdateQuantity = { id, delta -> viewModel.updateCartQuantity(id, delta) },
                                onCheckout = { method, addr -> viewModel.checkout(method, addr) },
                                onBack = { viewModel.navigateTo(AppScreen.HOME) }
                            )

                            AppScreen.ORDER_TRACKING -> TrackOrderScreen(
                                orders = orders,
                                selectedOrder = uiState.selectedOrder,
                                onSelectOrder = { viewModel.openOrderTracking(it) }
                            )

                            AppScreen.PROFILE -> ProfileScreen(
                                currentRole = uiState.userRole,
                                currentLanguage = uiState.currentLanguage,
                                onRoleSelect = { viewModel.setUserRole(it) },
                                onOpenLanguageDialog = { viewModel.toggleLanguageDialog(true) }
                            )
                        }
                    }
                }

                // Interactive Dialogs & Sheets
                if (uiState.showAddProduceDialog) {
                    AddProduceDialog(
                        onDismiss = { viewModel.toggleAddProduce(false) },
                        onSubmit = { name, cat, price, qty, farm, loc, grade ->
                            viewModel.listNewHarvest(name, cat, price, qty, farm, loc, grade)
                        }
                    )
                }

                if (uiState.showYieldCalculatorDialog) {
                    YieldCalculatorDialog(
                        onDismiss = { viewModel.toggleYieldCalculator(false) }
                    )
                }

                if (uiState.showLanguageDialog) {
                    LanguageDialog(
                        currentLanguage = uiState.currentLanguage,
                        onSelectLanguage = { viewModel.setLanguage(it) },
                        onDismiss = { viewModel.toggleLanguageDialog(false) }
                    )
                }

                if (uiState.showTraceabilitySheet) {
                    TraceabilitySheet(
                        produce = uiState.selectedProduce,
                        onDismiss = { viewModel.toggleTraceability(false) }
                    )
                }
            }
        }
    }
}

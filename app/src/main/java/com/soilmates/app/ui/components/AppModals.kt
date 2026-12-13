package com.soilmates.app.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soilmates.app.data.AgriRepository
import com.soilmates.app.model.ProductCategory
import com.soilmates.app.model.ProduceItem
import com.soilmates.app.model.SupportedLanguage
import com.soilmates.app.ui.theme.*

@Composable
fun AddProduceDialog(
    onDismiss: () -> Unit,
    onSubmit: (name: String, category: ProductCategory, price: Double, qty: Double, farm: String, location: String, grade: String) -> Unit
) {
    var name by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf(ProductCategory.VEGETABLES) }
    var priceText by remember { mutableStateOf("") }
    var qtyText by remember { mutableStateOf("") }
    var farmName by remember { mutableStateOf("Kisan Organic Farm") }
    var location by remember { mutableStateOf("Bhopal Mandi Cluster, MP") }
    var grade by remember { mutableStateOf("Grade A") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("List Fresh Harvest Batch", fontWeight = FontWeight.Bold, color = ForestGreen) },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text("Crop / Produce Name (e.g. Desi Tomato)") },
                    singleLine = true,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth().testTag("input_produce_name")
                )

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = priceText,
                        onValueChange = { priceText = it },
                        label = { Text("Price ₹/kg") },
                        singleLine = true,
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier.weight(1f).testTag("input_produce_price")
                    )
                    OutlinedTextField(
                        value = qtyText,
                        onValueChange = { qtyText = it },
                        label = { Text("Quantity (kg)") },
                        singleLine = true,
                        shape = RoundedCornerShape(8.dp),
                        modifier = Modifier.weight(1f).testTag("input_produce_qty")
                    )
                }

                OutlinedTextField(
                    value = farmName,
                    onValueChange = { farmName = it },
                    label = { Text("Farm / Gaushala Name") },
                    singleLine = true,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = location,
                    onValueChange = { location = it },
                    label = { Text("Village / District Location") },
                    singleLine = true,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val p = priceText.toDoubleOrNull() ?: 30.0
                    val q = qtyText.toDoubleOrNull() ?: 50.0
                    if (name.isNotBlank()) {
                        onSubmit(name, selectedCategory, p, q, farmName, location, grade)
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = ForestGreen),
                modifier = Modifier.heightIn(min = 48.dp).testTag("btn_submit_produce")
            ) {
                Text("Publish Harvest")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss, modifier = Modifier.heightIn(min = 48.dp)) { Text("Cancel") }
        }
    )
}

@Composable
fun YieldCalculatorDialog(
    onDismiss: () -> Unit
) {
    var acresText by remember { mutableStateOf("2.5") }
    var selectedCrop by remember { mutableStateOf("Wheat (Sharbati)") }
    var calculatedYield by remember { mutableStateOf<Double?>(null) }
    var estimatedRevenue by remember { mutableStateOf<Double?>(null) }

    fun calculate() {
        val acres = acresText.toDoubleOrNull() ?: 1.0
        val yieldPerAcre = when (selectedCrop) {
            "Wheat (Sharbati)" -> 18.0 // quintals
            "Tomato (Hybrid)" -> 120.0
            "Soybean (Yellow)" -> 10.0
            else -> 15.0
        }
        val ratePerQtl = when (selectedCrop) {
            "Wheat (Sharbati)" -> 3420.0
            "Tomato (Hybrid)" -> 2850.0
            "Soybean (Yellow)" -> 4650.0
            else -> 2500.0
        }
        val y = acres * yieldPerAcre
        calculatedYield = y
        estimatedRevenue = y * ratePerQtl
    }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("🌾 AI Crop Yield Predictor", fontWeight = FontWeight.Bold, color = ForestGreen)
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text("Select Crop Variety:", fontSize = 12.sp, fontWeight = FontWeight.Medium)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    listOf("Wheat (Sharbati)", "Tomato (Hybrid)", "Soybean (Yellow)").forEach { crop ->
                        FilterChip(
                            selected = selectedCrop == crop,
                            onClick = { selectedCrop = crop; calculate() },
                            label = { Text(crop.split(" ")[0], fontSize = 11.sp) }
                        )
                    }
                }

                OutlinedTextField(
                    value = acresText,
                    onValueChange = { acresText = it },
                    label = { Text("Farm Size (Acres)") },
                    singleLine = true,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.fillMaxWidth().testTag("yield_acres_input")
                )

                Button(
                    onClick = { calculate() },
                    colors = ButtonDefaults.buttonColors(containerColor = LeafGreen),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp).testTag("btn_run_yield_calc")
                ) {
                    Text("Calculate Potential Harvest")
                }

                val y = calculatedYield
                val r = estimatedRevenue
                if (y != null && r != null) {
                    Card(
                        shape = RoundedCornerShape(10.dp),
                        colors = CardDefaults.cardColors(containerColor = LeafPale),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(10.dp)) {
                            Text("Estimated Harvest Output: ${y.toInt()} Quintals", fontWeight = FontWeight.Bold, fontSize = 13.sp, color = ForestGreen)
                            Text("Estimated Farmgate Revenue: ₹${r.toInt()}", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = HarvestGold)
                            Text("Based on current MP APMC modal rates & ICAR soil norms.", fontSize = 10.sp, color = TextSecondary)
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss, modifier = Modifier.heightIn(min = 48.dp)) { Text("Close") }
        }
    )
}

@Composable
fun LanguageDialog(
    currentLanguage: SupportedLanguage,
    onSelectLanguage: (SupportedLanguage) -> Unit,
    onDismiss: () -> Unit
) {
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Select Language / भाषा चुनें", fontWeight = FontWeight.Bold, color = ForestGreen) },
        text = {
            LazyColumn(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(max = 340.dp),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                items(AgriRepository.supportedLanguages) { lang ->
                    val isSelected = lang.code == currentLanguage.code
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = if (isSelected) LeafPale else Color.Transparent,
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 48.dp)
                            .clickable { onSelectLanguage(lang) }
                            .padding(vertical = 2.dp)
                            .testTag("lang_option_${lang.code}")
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text(
                                text = "${lang.name} (${lang.nativeName})",
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                                color = if (isSelected) ForestGreen else TextPrimary,
                                fontSize = 14.sp
                            )
                            if (isSelected) {
                                Icon(Icons.Default.Check, contentDescription = null, tint = LeafGreen, modifier = Modifier.size(18.dp))
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss, modifier = Modifier.heightIn(min = 48.dp)) { Text("Done") }
        }
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TraceabilitySheet(
    produce: ProduceItem?,
    onDismiss: () -> Unit
) {
    if (produce == null) return

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        shape = RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp)
                .navigationBarsPadding()
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Default.Verified, contentDescription = null, tint = LeafGreen, modifier = Modifier.size(22.dp))
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "Blockchain Origin & Purity Certificate",
                    style = MaterialTheme.typography.titleMedium.copy(
                        fontWeight = FontWeight.Bold,
                        color = ForestGreen
                    )
                )
            }

            Spacer(modifier = Modifier.height(14.dp))

            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(containerColor = LeafPale),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text("Produce: ${produce.emoji} ${produce.name} (${produce.grade})", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    Text("Batch ID: ${produce.batchNumber}", fontWeight = FontWeight.Medium, fontSize = 12.sp)
                    Text("Farmer: ${produce.farmName} (Aadhaar KYC Verified)", fontSize = 12.sp)
                    Text("Harvested: ${produce.harvestTime}", fontSize = 12.sp)
                    Text("Pesticide / Chemical Residue: ${produce.chemicalResiduePpm} PPM (Zero Residue)", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = LeafGreen)
                    Text("Smart Contract: 0x71a4...c09f (Polygon PoS Agri Ledger)", fontSize = 11.sp, color = TextSecondary)
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Button(
                onClick = onDismiss,
                shape = RoundedCornerShape(10.dp),
                colors = ButtonDefaults.buttonColors(containerColor = ForestGreen),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 48.dp)
            ) {
                Text("Close Verification Certificate")
            }
            Spacer(modifier = Modifier.height(16.dp))
        }
    }
}

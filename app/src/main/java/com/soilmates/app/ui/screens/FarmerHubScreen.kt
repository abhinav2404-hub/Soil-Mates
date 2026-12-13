package com.soilmates.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soilmates.app.model.FarmerDispatchOrder
import com.soilmates.app.ui.theme.*

@Composable
fun FarmerHubScreen(
    dispatches: List<FarmerDispatchOrder>,
    onVerifyOtp: (String, String) -> Unit,
    onOpenAddProduce: () -> Unit,
    onOpenYieldCalculator: () -> Unit,
    modifier: Modifier = Modifier
) {
    val totalEarnings = dispatches.sumOf { it.totalPayout }
    val pendingHandover = dispatches.filter { !it.isOtpVerified }.size

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp, 16.dp, 16.dp, 96.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Kisan Dashboard Header
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = ForestGreen),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(40.dp)
                                    .clip(CircleShape)
                                    .background(HarvestGold),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("🚜", fontSize = 22.sp)
                            }
                            Spacer(modifier = Modifier.width(10.dp))
                            Column {
                                Text(
                                    text = "Kisan Farmgate Hub",
                                    style = MaterialTheme.typography.titleMedium.copy(
                                        fontWeight = FontWeight.Bold,
                                        color = Color.White
                                    )
                                )
                                Text(
                                    text = "Vidisha & Bhopal Mandi Cluster",
                                    style = MaterialTheme.typography.labelSmall.copy(
                                        color = Color.White.copy(alpha = 0.8f)
                                    )
                                )
                            }
                        }

                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = LeafGreen,
                            contentColor = Color.White
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.VerifiedUser,
                                    contentDescription = null,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Aadhaar KYC", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    // Financial metrics row
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(ForestGreenDark.copy(alpha = 0.6f), RoundedCornerShape(12.dp))
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column {
                            Text("Total Escrow Orders", fontSize = 10.sp, color = Color.White.copy(alpha = 0.7f))
                            Text("₹${totalEarnings.toInt()}", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = HarvestGold)
                        }
                        Column {
                            Text("Pending Farm Handover", fontSize = 10.sp, color = Color.White.copy(alpha = 0.7f))
                            Text("$pendingHandover Batches", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color.White)
                        }
                        Column {
                            Text("UPI Payout Rate", fontSize = 10.sp, color = Color.White.copy(alpha = 0.7f))
                            Text("Instant", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = LeafGreenLight)
                        }
                    }
                }
            }
        }

        // Action Buttons Row (List Produce, Predict Yield)
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Button(
                    onClick = onOpenAddProduce,
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = LeafGreen,
                        contentColor = Color.White
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .testTag("btn_list_harvest")
                ) {
                    Icon(Icons.Default.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("List New Harvest", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }

                OutlinedButton(
                    onClick = onOpenYieldCalculator,
                    shape = RoundedCornerShape(12.dp),
                    colors = ButtonDefaults.outlinedButtonColors(
                        contentColor = ForestGreen
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .testTag("btn_yield_calculator")
                ) {
                    Text("🌾 Predict Yield", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
            }
        }

        // Dispatches Header
        item {
            Text(
                text = "Active Farmgate Logistics & Handover:",
                fontWeight = FontWeight.Bold,
                fontSize = 15.sp,
                color = ForestGreen
            )
        }

        // Dispatch Items
        items(dispatches, key = { it.id }) { dispatch ->
            var otpInput by remember { mutableStateOf("") }

            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .testTag("dispatch_card_${dispatch.id}")
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(dispatch.emoji, fontSize = 24.sp)
                            Spacer(modifier = Modifier.width(8.dp))
                            Column {
                                Text(
                                    text = dispatch.cropName,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 15.sp
                                )
                                Text(
                                    text = "Batch: ${dispatch.batchNumber} • ${dispatch.crateCount} Crates (${dispatch.quantityKg.toInt()} kg)",
                                    fontSize = 11.sp,
                                    color = TextSecondary
                                )
                            }
                        }

                        Text(
                            text = "₹${dispatch.totalPayout.toInt()}",
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 16.sp,
                            color = ForestGreen
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))
                    HorizontalDivider(color = CardBorder, thickness = 0.5.dp)
                    Spacer(modifier = Modifier.height(8.dp))

                    Text(
                        text = "Buyer: ${dispatch.buyerName} (${dispatch.destinationCity})",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Medium
                    )

                    Spacer(modifier = Modifier.height(4.dp))

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Icon(
                            imageVector = Icons.Default.LocalShipping,
                            contentDescription = null,
                            tint = ForestGreen,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            text = "${dispatch.riderName} (${dispatch.riderPhone})",
                            fontSize = 11.sp,
                            color = TextSecondary
                        )
                    }

                    Text(
                        text = dispatch.riderStatus,
                        fontSize = 11.sp,
                        color = if (dispatch.isOtpVerified) LeafGreen else HarvestGold,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(top = 2.dp)
                    )

                    Spacer(modifier = Modifier.height(10.dp))

                    if (dispatch.isOtpVerified) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = LeafPale,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(10.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.CheckCircle,
                                    contentDescription = null,
                                    tint = LeafGreen,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = "Farmgate Handover Complete • Escrow Credited",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = LeafGreen
                                )
                            }
                        }
                    } else {
                        // Handover OTP verification row
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = HarvestGoldLight,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(10.dp)) {
                                Text(
                                    text = "Rider Handover Code: ${dispatch.handoverOtp}",
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    color = ForestGreenDark
                                )
                                Spacer(modifier = Modifier.height(6.dp))
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    OutlinedTextField(
                                        value = otpInput,
                                        onValueChange = { if (it.length <= 4) otpInput = it },
                                        placeholder = { Text("4-digit OTP", fontSize = 11.sp) },
                                        singleLine = true,
                                        shape = RoundedCornerShape(8.dp),
                                        modifier = Modifier
                                            .weight(1f)
                                            .heightIn(min = 52.dp)
                                            .testTag("otp_input_${dispatch.id}")
                                    )
                                    Button(
                                        onClick = { onVerifyOtp(dispatch.id, otpInput) },
                                        shape = RoundedCornerShape(8.dp),
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = ForestGreen
                                        ),
                                        modifier = Modifier
                                            .heightIn(min = 48.dp)
                                            .testTag("btn_verify_otp_${dispatch.id}")
                                    ) {
                                        Text("Confirm Handover", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

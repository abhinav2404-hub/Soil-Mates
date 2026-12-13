package com.soilmates.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soilmates.app.model.SupportedLanguage
import com.soilmates.app.model.UserRole
import com.soilmates.app.ui.theme.*

@Composable
fun ProfileScreen(
    currentRole: UserRole,
    currentLanguage: SupportedLanguage,
    onRoleSelect: (UserRole) -> Unit,
    onOpenLanguageDialog: () -> Unit,
    modifier: Modifier = Modifier
) {
    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background),
        contentPadding = PaddingValues(16.dp, 16.dp, 16.dp, 96.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // User Profile Card
        item {
            Card(
                shape = RoundedCornerShape(18.dp),
                colors = CardDefaults.cardColors(containerColor = ForestGreen),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(18.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(54.dp)
                            .clip(CircleShape)
                            .background(HarvestGold),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("🧑‍🌾", fontSize = 28.sp)
                    }

                    Spacer(modifier = Modifier.width(14.dp))

                    Column {
                        Text(
                            text = when (currentRole) {
                                UserRole.FARMER -> "Ramesh Patel (Kisan)"
                                UserRole.VENDOR -> "Vijay Traders (Mandi Vendor)"
                                UserRole.ADMIN -> "APMC Officer Sharma"
                                UserRole.CONSUMER -> "Priya Sharma (Consumer)"
                            },
                            style = MaterialTheme.typography.titleMedium.copy(
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                        )
                        Text(
                            text = "Aadhaar Verified • +91 98261 54321",
                            fontSize = 11.sp,
                            color = Color.White.copy(alpha = 0.8f)
                        )
                        Surface(
                            shape = RoundedCornerShape(6.dp),
                            color = HarvestGoldLight,
                            modifier = Modifier.padding(top = 4.dp)
                        ) {
                            Text(
                                text = "Active Role: ${currentRole.label}",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = ForestGreenDark,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }
                }
            }
        }

        // Switch Role Section
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Switch Application Mode / Role:",
                        fontWeight = FontWeight.Bold,
                        fontSize = 14.sp,
                        color = ForestGreen
                    )
                    Spacer(modifier = Modifier.height(10.dp))

                    UserRole.values().forEach { role ->
                        val isSelected = role == currentRole
                        Surface(
                            shape = RoundedCornerShape(10.dp),
                            color = if (isSelected) LeafPale else Color.Transparent,
                            border = if (isSelected) ButtonDefaults.outlinedButtonBorder else null,
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 48.dp)
                                .clickable { onRoleSelect(role) }
                                .padding(vertical = 2.dp)
                                .testTag("select_role_${role.name.lowercase()}")
                        ) {
                            Row(
                                modifier = Modifier.padding(10.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                RadioButton(
                                    selected = isSelected,
                                    onClick = { onRoleSelect(role) }
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Column {
                                    Text(
                                        text = role.label,
                                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                        fontSize = 13.sp,
                                        color = if (isSelected) ForestGreen else TextPrimary
                                    )
                                    Text(
                                        text = when (role) {
                                            UserRole.CONSUMER -> "Shop 100% fresh, pesticide-free harvest directly from kisans"
                                            UserRole.FARMER -> "List batches, track cold chain riders, receive UPI escrow payouts"
                                            UserRole.VENDOR -> "APMC mandi price intelligence and wholesale bulk procurement"
                                            UserRole.ADMIN -> "Platform audits, cold chain monitoring, APMC dispatch logs"
                                        },
                                        fontSize = 10.sp,
                                        color = TextSecondary
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // Language Selector Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 56.dp)
                    .clickable(onClick = onOpenLanguageDialog)
                    .testTag("profile_language_item")
            ) {
                Row(
                    modifier = Modifier.padding(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(36.dp)
                                .clip(CircleShape)
                                .background(LeafPale),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(Icons.Default.Translate, contentDescription = null, tint = ForestGreen, modifier = Modifier.size(18.dp))
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column {
                            Text("Language / भाषा", fontWeight = FontWeight.Bold, fontSize = 13.sp)
                            Text("${currentLanguage.name} (${currentLanguage.nativeName})", fontSize = 11.sp, color = TextSecondary)
                        }
                    }
                    Text("Change →", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = ForestGreen)
                }
            }
        }

        // Kisan Support & Helpline Card
        item {
            Card(
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = LeafPale),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.SupportAgent, contentDescription = null, tint = ForestGreen)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "National Kisan Call Centre (Toll-Free)",
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp,
                            color = ForestGreen
                        )
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Dial 1800-180-1551 for free ICAR agronomist advice, crop advisories, and weather warnings in 22 languages.",
                        fontSize = 11.sp,
                        color = ForestGreenDark
                    )
                }
            }
        }

        // App Footer & Version Info
        item {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "Soil Mates • Direct Farmer Marketplace",
                    fontWeight = FontWeight.Bold,
                    fontSize = 12.sp,
                    color = TextSecondary
                )
                Text(
                    text = "Version 1.0.0 (Native Android) • Indian AgriTech Initiative",
                    fontSize = 10.sp,
                    color = TextSecondary.copy(alpha = 0.7f)
                )
            }
        }
    }
}

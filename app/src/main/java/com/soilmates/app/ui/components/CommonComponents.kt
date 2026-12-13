package com.soilmates.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.soilmates.app.model.ProduceItem
import com.soilmates.app.model.UserRole
import com.soilmates.app.ui.theme.*
import com.soilmates.app.viewmodel.AppScreen

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SoilMatesTopBar(
    currentRole: UserRole,
    cartItemCount: Int,
    currentLanguageName: String,
    onRoleClick: () -> Unit,
    onLanguageClick: () -> Unit,
    onCartClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    TopAppBar(
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(HarvestGold),
                    contentAlignment = Alignment.Center
                ) {
                    Text("🌾", fontSize = 20.sp)
                }
                Column {
                    Text(
                        text = "Soil Mates",
                        style = MaterialTheme.typography.titleMedium.copy(
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onPrimary
                        )
                    )
                    Text(
                        text = "Kisan-to-Consumer AgriTech",
                        style = MaterialTheme.typography.labelSmall.copy(
                            color = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.8f)
                        )
                    )
                }
            }
        },
        actions = {
            // Role switcher pill
            AssistChip(
                onClick = onRoleClick,
                label = {
                    Text(
                        text = currentRole.name,
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = ForestGreen
                    )
                },
                leadingIcon = {
                    Icon(
                        imageVector = when (currentRole) {
                            UserRole.FARMER -> Icons.Default.Agriculture
                            UserRole.VENDOR -> Icons.Default.Storefront
                            UserRole.ADMIN -> Icons.Default.AdminPanelSettings
                            UserRole.CONSUMER -> Icons.Default.ShoppingBag
                        },
                        contentDescription = "Switch Role",
                        modifier = Modifier.size(14.dp),
                        tint = ForestGreen
                    )
                },
                colors = AssistChipDefaults.assistChipColors(
                    containerColor = HarvestGoldLight
                ),
                border = null,
                modifier = Modifier
                    .padding(end = 4.dp)
                    .testTag("role_switcher_chip")
            )

            // Language switcher button
            IconButton(
                onClick = onLanguageClick,
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .testTag("language_button")
            ) {
                Icon(
                    imageVector = Icons.Default.Translate,
                    contentDescription = "Select Language",
                    tint = MaterialTheme.colorScheme.onPrimary
                )
            }

            // Cart icon with badge
            IconButton(
                onClick = onCartClick,
                modifier = Modifier
                    .minimumInteractiveComponentSize()
                    .testTag("cart_top_button")
            ) {
                BadgedBox(
                    badge = {
                        if (cartItemCount > 0) {
                            Badge(
                                containerColor = HarvestGold,
                                contentColor = ForestGreenDark
                            ) {
                                Text(
                                    text = "$cartItemCount",
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                ) {
                    Icon(
                        imageVector = Icons.Default.ShoppingCart,
                        contentDescription = "Shopping Cart",
                        tint = MaterialTheme.colorScheme.onPrimary
                    )
                }
            }
        },
        colors = TopAppBarDefaults.topAppBarColors(
            containerColor = ForestGreen
        ),
        modifier = modifier
    )
}

@Composable
fun SoilMatesBottomNav(
    currentScreen: AppScreen,
    userRole: UserRole,
    onNavigate: (AppScreen) -> Unit,
    modifier: Modifier = Modifier
) {
    NavigationBar(
        containerColor = MaterialTheme.colorScheme.surface,
        tonalElevation = 8.dp,
        windowInsets = WindowInsets.navigationBars,
        modifier = modifier
    ) {
        val navItems = listOf(
            NavItem(AppScreen.HOME, "Shop", Icons.Default.Storefront, Icons.Outlined.Storefront),
            NavItem(AppScreen.MARKET, "Mandi", Icons.Default.TrendingUp, Icons.Outlined.TrendingUp),
            NavItem(AppScreen.AI_DOCTOR, "AI Doctor", Icons.Default.Biotech, Icons.Outlined.Biotech),
            NavItem(
                screen = when (userRole) {
                    UserRole.FARMER -> AppScreen.FARMER_HUB
                    UserRole.VENDOR -> AppScreen.MARKET
                    UserRole.ADMIN -> AppScreen.FARMER_HUB
                    UserRole.CONSUMER -> AppScreen.ORDER_TRACKING
                },
                label = when (userRole) {
                    UserRole.FARMER -> "Kisan Hub"
                    UserRole.VENDOR -> "Wholesale"
                    UserRole.ADMIN -> "Dispatches"
                    UserRole.CONSUMER -> "Track"
                },
                selectedIcon = Icons.Default.LocalShipping,
                unselectedIcon = Icons.Outlined.LocalShipping
            ),
            NavItem(AppScreen.PROFILE, "Profile", Icons.Default.Person, Icons.Outlined.Person)
        )

        navItems.forEach { item ->
            val isSelected = currentScreen == item.screen ||
                    (item.screen == AppScreen.AI_DOCTOR && currentScreen == AppScreen.DIAGNOSIS_RESULT) ||
                    (item.screen == AppScreen.HOME && currentScreen == AppScreen.PRODUCT_DETAIL)

            NavigationBarItem(
                selected = isSelected,
                onClick = { onNavigate(item.screen) },
                icon = {
                    Icon(
                        imageVector = if (isSelected) item.selectedIcon else item.unselectedIcon,
                        contentDescription = item.label,
                        modifier = Modifier.size(24.dp)
                    )
                },
                label = {
                    Text(
                        text = item.label,
                        fontSize = 11.sp,
                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal
                    )
                },
                colors = NavigationBarItemDefaults.colors(
                    selectedIconColor = ForestGreen,
                    selectedTextColor = ForestGreen,
                    indicatorColor = HarvestGoldLight,
                    unselectedIconColor = TextSecondary,
                    unselectedTextColor = TextSecondary
                ),
                modifier = Modifier.testTag("nav_item_${item.label.lowercase().replace(" ", "_")}")
            )
        }
    }
}

private data class NavItem(
    val screen: AppScreen,
    val label: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector
)

@Composable
fun ProduceCard(
    produce: ProduceItem,
    onProduceClick: () -> Unit,
    onAddToCart: () -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onProduceClick)
            .testTag("produce_card_${produce.id}")
    ) {
        Column {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(140.dp)
            ) {
                Image(
                    painter = painterResource(id = produce.imageRes),
                    contentDescription = produce.name,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )

                // Top badges
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    if (produce.isOrganic) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = LeafGreen,
                            contentColor = Color.White
                        ) {
                            Text(
                                text = "100% Organic",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    } else {
                        Spacer(modifier = Modifier.width(1.dp))
                    }

                    if (produce.isFreshToday) {
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = HarvestGold,
                            contentColor = ForestGreenDark
                        ) {
                            Text(
                                text = "Harvested Today",
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                            )
                        }
                    }
                }

                // Delivery badge
                Surface(
                    shape = RoundedCornerShape(topStart = 8.dp),
                    color = ForestGreen.copy(alpha = 0.9f),
                    contentColor = Color.White,
                    modifier = Modifier
                        .align(Alignment.BottomEnd)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Bolt,
                            contentDescription = null,
                            tint = HarvestGold,
                            modifier = Modifier.size(12.dp)
                        )
                        Text(
                            text = "${produce.deliveryHours}h Farmgate Delivery",
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Medium
                        )
                    }
                }
            }

            Column(
                modifier = Modifier.padding(12.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = produce.name,
                        style = MaterialTheme.typography.titleMedium.copy(
                            fontWeight = FontWeight.Bold
                        ),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Star,
                            contentDescription = "Rating",
                            tint = HarvestGold,
                            modifier = Modifier.size(14.dp)
                        )
                        Spacer(modifier = Modifier.width(2.dp))
                        Text(
                            text = "${produce.rating}",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }

                Spacer(modifier = Modifier.height(2.dp))

                Text(
                    text = "${produce.farmName} • ${produce.location}",
                    fontSize = 11.sp,
                    color = TextSecondary,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )

                Spacer(modifier = Modifier.height(8.dp))

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        Row(verticalAlignment = Alignment.Bottom) {
                            Text(
                                text = "₹${produce.pricePerKg.toInt()}",
                                style = MaterialTheme.typography.titleLarge.copy(
                                    fontWeight = FontWeight.ExtraBold,
                                    color = ForestGreen
                                )
                            )
                            Text(
                                text = " / ${produce.unit}",
                                fontSize = 12.sp,
                                color = TextSecondary,
                                modifier = Modifier.padding(bottom = 2.dp)
                            )
                        }
                        if (produce.farmerAadhaarVerified) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(
                                    imageVector = Icons.Default.Verified,
                                    contentDescription = "Verified Kisan",
                                    tint = LeafGreen,
                                    modifier = Modifier.size(12.dp)
                                )
                                Spacer(modifier = Modifier.width(2.dp))
                                Text(
                                    text = "Aadhaar Verified",
                                    fontSize = 10.sp,
                                    color = LeafGreen,
                                    fontWeight = FontWeight.Medium
                                )
                            }
                        }
                    }

                    FilledTonalButton(
                        onClick = onAddToCart,
                        shape = RoundedCornerShape(10.dp),
                        colors = ButtonDefaults.filledTonalButtonColors(
                            containerColor = LeafPale,
                            contentColor = ForestGreen
                        ),
                        contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                        modifier = Modifier
                            .heightIn(min = 48.dp)
                            .testTag("btn_add_cart_${produce.id}")
                    ) {
                        Icon(
                            imageVector = Icons.Default.Add,
                            contentDescription = null,
                            modifier = Modifier.size(16.dp)
                        )
                        Spacer(modifier = Modifier.width(4.dp))
                        Text("Add", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}

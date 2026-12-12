import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ScreenId,
  UserRole,
  ProduceItem,
  CartItem,
  OrderItem,
  CropDiagnosis,
  SupportedLanguage,
  VendorReview,
  FarmerDispatchOrder
} from './types';
import {
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_VENDOR_REVIEWS,
  INITIAL_FARMER_DISPATCHES,
  SAMPLE_DIAGNOSES
} from './data/agriData';
import { PhoneContainer } from './components/PhoneContainer';
import { BottomNav } from './components/BottomNav';
import { ErrorBoundary } from './components/ErrorBoundary';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { AppLoadingScreen, SignOutConfirmModal } from './components/MotionPrimitives';
import { LoginScreen } from './components/LoginScreen';
import { HomeScreen } from './components/HomeScreen';
import { FarmerHubScreen } from './components/FarmerHubScreen';
import { VendorHubScreen } from './components/VendorHubScreen';
import { AiDoctorScreen } from './components/AiDoctorScreen';
import { DiagnosisResultScreen } from './components/DiagnosisResultScreen';
import { MarketScreen } from './components/MarketScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { SellProduceScreen } from './components/SellProduceScreen';
import { CartScreen } from './components/CartScreen';
import { PaymentMethodScreen } from './components/PaymentMethodScreen';
import { OrdersScreen } from './components/OrdersScreen';
import { TrackOrderScreen } from './components/TrackOrderScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { LanguageModal } from './components/LanguageModal';
import { VoiceQueryModal } from './components/VoiceQueryModal';
import { SupportModal } from './components/SupportModal';
import { ChatBotPanel } from './components/ChatBotPanel';
import { ProduceOriginModal } from './components/ProduceOriginModal';
import { CameraQRScannerModal } from './components/CameraQRScannerModal';
import { VendorReviewsModal } from './components/VendorReviewsModal';
import { PWAInstallModal } from './components/PWAInstallModal';
import { YieldPredictionModal } from './components/YieldPredictionModal';
import { FarmerMaterialListerModal } from './components/FarmerMaterialListerModal';
import { AdminDashboardScreen } from './components/AdminDashboardScreen';
import { Toast } from './components/Toast';
import { api } from './services/api';
import { useProducts } from './hooks/useProducts';
import { useOrders } from './hooks/useOrders';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { isNativePlatform } from './config/env';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';

export default function App() {
  const isOnline = useOnlineStatus();
  const nativeApp = isNativePlatform();

  const [isLowPowerDevice] = useState<boolean>(() => {
    if (typeof navigator === 'undefined') return false;
    const cores = navigator.hardwareConcurrency || 8;
    const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory || 4;
    const saveData = Boolean(
      (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData
    );
    return cores <= 4 || mem <= 2 || saveData;
  });

  const [userRole, setUserRole] = useState<UserRole>(() => {
    const savedUser = localStorage.getItem('soilMatesUser');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        return parsed.role?.toLowerCase() || 'consumer';
      } catch {
        return 'consumer';
      }
    }
    return 'farmer';
  });

  // Start authenticated users directly in their dashboard; unauthenticated visitors see the Login Page ('s-login')
  const [currentScreen, setCurrentScreen] = useState<ScreenId>(() => {
    const savedToken = localStorage.getItem('soilMatesToken');
    const savedUser = localStorage.getItem('soilMatesUser');
    if (savedToken && savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        const r = parsed.role?.toLowerCase();
        return r === 'farmer' ? 's-farmer' : r === 'admin' ? 's-admin' : r === 'vendor' ? 's-vendor' : 's-home';
      } catch {
        return 's-home';
      }
    }
    return 's-login';
  });

  const [screenHistory, setScreenHistory] = useState<ScreenId[]>([]);
  const [screenRetryNonce, setScreenRetryNonce] = useState<number>(0);

  const {
    products,
    setProducts,
    isStale: productsStale,
    lastUpdated: productsUpdatedAt,
    refetch: refetchProducts
  } = useProducts();

  const {
    orders,
    setOrders,
    isStale: ordersStale,
    lastUpdated: ordersUpdatedAt,
    refetch: refetchOrders
  } = useOrders();

  const [selectedProduct, setSelectedProduct] = useState<ProduceItem>(
    () => products[0] || INITIAL_PRODUCTS[0]
  );
  const [cart, setCart] = useState<CartItem[]>([
    { produce: INITIAL_PRODUCTS[0], quantity: 2 },
    { produce: INITIAL_PRODUCTS[1], quantity: 3 },
    { produce: INITIAL_PRODUCTS[3], quantity: 1 }
  ]);
  const [selectedOrder, setSelectedOrder] = useState<OrderItem>(
    () => orders[0] || INITIAL_ORDERS[0]
  );
  const [farmerDispatches, setFarmerDispatches] = useState<FarmerDispatchOrder[]>(INITIAL_FARMER_DISPATCHES);
  const [currentDiagnosis, setCurrentDiagnosis] = useState<CropDiagnosis>(SAMPLE_DIAGNOSES[0]);
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>(() => {
    const savedLang = localStorage.getItem('soilMatesLanguage') as SupportedLanguage | null;
    return savedLang || 'English';
  });
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('soilMatesDarkMode') === '1';
  });

  // Modals, Drawer & Chat state
  const [reviews, setReviews] = useState<VendorReview[]>(INITIAL_VENDOR_REVIEWS);
  const [isMoreOpen, setIsMoreOpen] = useState<boolean>(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState<boolean>(false);
  const [isVendorReviewsOpen, setIsVendorReviewsOpen] = useState<boolean>(false);
  const [vendorReviewProduct, setVendorReviewProduct] = useState<ProduceItem | null>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState<boolean>(false);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState<boolean>(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [voiceContext, setVoiceContext] = useState<string>('crop');
  const [isSupportModalOpen, setIsSupportModalOpen] = useState<boolean>(false);
  const [isOriginModalOpen, setIsOriginModalOpen] = useState<boolean>(false);
  const [originProduce, setOriginProduce] = useState<ProduceItem | null>(null);
  const [isYieldCalculatorOpen, setIsYieldCalculatorOpen] = useState<boolean>(false);
  const [isMaterialListerOpen, setIsMaterialListerOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [activeFarmerChat, setActiveFarmerChat] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState<boolean>(false);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isSignOutConfirmOpen, setIsSignOutConfirmOpen] = useState<boolean>(false);

  // Screen-level overlay back handler (e.g. Cart OTP modal / step back, Market crop sheet, Login forgot modal)
  const overlayCloserRef = useRef<(() => boolean) | null>(null);
  const registerBackHandler = useCallback((handler: (() => boolean) | null) => {
    overlayCloserRef.current = handler;
  }, []);

  useEffect(() => {
    overlayCloserRef.current = null;
  }, [currentScreen]);

  // Keep selectedProduct/selectedOrder synced when live products/orders load
  useEffect(() => {
    if (products.length > 0 && !products.some((p) => p.id === selectedProduct.id)) {
      setSelectedProduct(products[0]);
    }
  }, [products, selectedProduct.id]);

  useEffect(() => {
    if (orders.length > 0 && !orders.some((o) => o.id === selectedOrder.id)) {
      setSelectedOrder(orders[0]);
    }
  }, [orders, selectedOrder.id]);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    document.body.classList.toggle('dark-mode', isDarkMode);
    document.body.classList.toggle('dark', isDarkMode);
    localStorage.setItem('soilMatesDarkMode', isDarkMode ? '1' : '0');
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('soilMatesLanguage', currentLanguage);
  }, [currentLanguage]);

  // Short branded startup splash while initial caches/requests settle
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoading(false);
    }, 360);
    return () => clearTimeout(timer);
  }, []);

  // Re-fetch when returning online
  useEffect(() => {
    if (isOnline) {
      void refetchProducts();
      if (localStorage.getItem('soilMatesToken')) {
        void refetchOrders();
      }
    }
  }, [isOnline, refetchProducts, refetchOrders]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }, []);

  const handleNavigate = useCallback(
    (screen: ScreenId) => {
      if (screen !== currentScreen) {
        if (screen === 's-login') {
          setScreenHistory([]);
        } else {
          setScreenHistory((prev) => [...prev.slice(-19), currentScreen]);
          if (typeof window !== 'undefined' && window.history?.pushState) {
            window.history.pushState({ smNav: screen }, '');
          }
        }
      }
      setCurrentScreen(screen);
      setIsChatOpen(false);
      setIsMoreOpen(false);
      window.scrollTo({ top: 0, behavior: isLowPowerDevice ? 'auto' : 'smooth' });
    },
    [currentScreen, isLowPowerDevice]
  );

  const handleBackNavigationOutcome = useCallback((): 'overlay' | 'screen' | 'none' => {
    // 1. Close global confirmation & sheet modals first (top-most first)
    if (isSignOutConfirmOpen) {
      setIsSignOutConfirmOpen(false);
      return 'overlay';
    }
    if (isInstallModalOpen) {
      setIsInstallModalOpen(false);
      return 'overlay';
    }
    if (isVendorReviewsOpen) {
      setIsVendorReviewsOpen(false);
      return 'overlay';
    }
    if (isQRScannerOpen) {
      setIsQRScannerOpen(false);
      return 'overlay';
    }
    if (isOriginModalOpen) {
      setIsOriginModalOpen(false);
      return 'overlay';
    }
    if (isYieldCalculatorOpen) {
      setIsYieldCalculatorOpen(false);
      return 'overlay';
    }
    if (isMaterialListerOpen) {
      setIsMaterialListerOpen(false);
      return 'overlay';
    }
    if (isSupportModalOpen) {
      setIsSupportModalOpen(false);
      return 'overlay';
    }
    if (isVoiceModalOpen) {
      setIsVoiceModalOpen(false);
      return 'overlay';
    }
    if (isLanguageModalOpen) {
      setIsLanguageModalOpen(false);
      return 'overlay';
    }

    // 2. Ask active screen if it has an open sub-modal or internal step to close
    if (overlayCloserRef.current && overlayCloserRef.current()) {
      return 'overlay';
    }

    // 3. Close assistant panel or More bottom sheet
    if (isChatOpen) {
      setIsChatOpen(false);
      setActiveFarmerChat(undefined);
      return 'overlay';
    }
    if (isMoreOpen) {
      setIsMoreOpen(false);
      return 'overlay';
    }

    // 4. Pop screen history stack
    if (screenHistory.length > 0) {
      const previous = screenHistory[screenHistory.length - 1];
      setScreenHistory((prev) => prev.slice(0, -1));
      setCurrentScreen(previous);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return 'screen';
    }

    return 'none';
  }, [
    isSignOutConfirmOpen,
    isInstallModalOpen,
    isVendorReviewsOpen,
    isQRScannerOpen,
    isOriginModalOpen,
    isYieldCalculatorOpen,
    isMaterialListerOpen,
    isSupportModalOpen,
    isVoiceModalOpen,
    isLanguageModalOpen,
    isChatOpen,
    isMoreOpen,
    screenHistory
  ]);

  const handleBackNavigation = useCallback((): boolean => {
    return handleBackNavigationOutcome() !== 'none';
  }, [handleBackNavigationOutcome]);

  // Keep latest back handler accessible to native Capacitor listener & popstate without re-subscribing
  const latestBackOutcomeRef = useRef(handleBackNavigationOutcome);
  useEffect(() => {
    latestBackOutcomeRef.current = handleBackNavigationOutcome;
  }, [handleBackNavigationOutcome]);

  // Android hardware back button (Capacitor App plugin) + Browser back button (popstate)
  useEffect(() => {
    let capListener: { remove: () => Promise<void> } | null = null;
    let disposed = false;

    if (Capacitor.isNativePlatform()) {
      CapacitorApp.addListener('backButton', () => {
        const outcome = latestBackOutcomeRef.current();
        if (outcome === 'none') {
          void CapacitorApp.exitApp();
        }
      })
        .then((handle) => {
          if (disposed) {
            void handle.remove();
          } else {
            capListener = handle;
          }
        })
        .catch(() => {});
    }

    const handlePopState = () => {
      const outcome = latestBackOutcomeRef.current();
      if (outcome === 'overlay' && typeof window !== 'undefined' && window.history?.pushState) {
        // Keep history aligned when an overlay/modal consumed the browser back event
        window.history.pushState({ smNav: 'active' }, '');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      disposed = true;
      window.removeEventListener('popstate', handlePopState);
      if (capListener) {
        void capListener.remove();
      }
    };
  }, []);

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    setScreenHistory([]);
    if (role === 'admin') {
      setCurrentScreen('s-admin');
      showToast('Platform Command Center active.');
    } else if (role === 'vendor') {
      setCurrentScreen('s-vendor');
      showToast('Vendor Hub activated.');
    } else if (role === 'farmer') {
      setCurrentScreen('s-farmer');
      showToast('Welcome back, Farmer Ramesh Patel.');
    } else {
      setCurrentScreen('s-home');
      showToast('Welcome to Soil Mates Marketplace.');
    }
    if (localStorage.getItem('soilMatesToken')) {
      void refetchOrders();
    }
  };

  const handleRequestLogout = () => {
    setIsSignOutConfirmOpen(true);
  };

  const handleConfirmLogout = () => {
    setIsSignOutConfirmOpen(false);
    setScreenHistory([]);
    localStorage.removeItem('soilMatesToken');
    localStorage.removeItem('soilMatesUser');
    showToast('Signed out of account.');
    setCurrentScreen('s-login');
  };

  const handleAddToCart = (item: ProduceItem, quantity: number = 1) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.produce.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.produce.id === item.id ? { ...c, quantity: c.quantity + quantity } : c
        );
      }
      return [...prev, { produce: item, quantity }];
    });
    showToast(`Added ${quantity} ${item.unit} ${item.name} to Cart`);
  };

  const handleUpdateCartQuantity = (produceId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.produce.id === produceId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveCartItem = (produceId: string) => {
    setCart((prev) => prev.filter((item) => item.produce.id !== produceId));
    showToast('Item removed from cart.');
  };

  const handlePlaceOrder = async (newOrder: OrderItem) => {
    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrder(newOrder);

    try {
      await api.createOrder({
        items: cart.map((c) => ({ productId: c.produce.id, quantity: c.quantity })),
        deliveryAddress: {
          street: 'Arera Colony Phase 2',
          city: 'Bhopal',
          state: 'Madhya Pradesh',
          pincode: '462016'
        }
      });
    } catch (err) {
      console.warn('[App] Local order placed, API sync note:', err);
    }
    setCart([]);
  };

  const handleAddProduct = async (newProduct: ProduceItem) => {
    setProducts((prev) => [newProduct, ...prev]);
    try {
      await api.createProduct({
        name: newProduct.name,
        category: newProduct.category,
        price: newProduct.pricePerKg,
        unit: newProduct.unit,
        quantity: newProduct.availableKg,
        location: newProduct.location,
        farmName: newProduct.farmName,
        emoji: newProduct.emoji,
        grade: newProduct.grade,
        isOrganic: newProduct.isOrganic,
        description: newProduct.description
      });
      showToast(`${newProduct.name} published to marketplace.`);
    } catch (err) {
      console.warn('[App] Local product added:', err);
    }
  };

  const handleApplyYieldToListing = (cropName: string, quantityKg: number, pricePerKg: number) => {
    handleNavigate('s-sell');
    showToast(`Pre-filled listing: ${quantityKg.toLocaleString('en-IN')}kg ${cropName} @ ₹${pricePerKg}/kg`);
  };

  const handleOpenFarmerChat = (farmName: string) => {
    setActiveFarmerChat(farmName);
    setIsChatOpen(true);
  };

  const handleStartVoice = (ctx: string) => {
    setVoiceContext(ctx);
    setIsVoiceModalOpen(true);
  };

  const handleOpenOriginModal = (produceId?: string) => {
    if (produceId) {
      const found = products.find((p) => p.id === produceId);
      if (found) {
        setOriginProduce(found);
      }
    } else {
      setOriginProduce(selectedProduct);
    }
    setIsOriginModalOpen(true);
  };

  const handleAddReview = (newReviewData: Omit<VendorReview, 'id' | 'date' | 'helpfulCount'>) => {
    const newReview: VendorReview = {
      ...newReviewData,
      id: `rev-${Date.now()}`,
      date: 'Just now',
      helpfulCount: 0
    };
    setReviews((prev) => [newReview, ...prev]);

    setProducts((prev) =>
      prev.map((item) => {
        if (
          item.id === newReview.produceId ||
          item.farmName.toLowerCase() === newReview.farmerName.toLowerCase()
        ) {
          const matchingReviews = [
            newReview,
            ...reviews.filter(
              (r) =>
                r.produceId === item.id ||
                r.farmerName.toLowerCase() === item.farmName.toLowerCase()
            )
          ];
          const newAvg = Number(
            (
              matchingReviews.reduce((sum, r) => sum + r.rating, 0) /
              matchingReviews.length
            ).toFixed(1)
          );
          return {
            ...item,
            rating: newAvg,
            reviewsCount: matchingReviews.length
          };
        }
        return item;
      })
    );

    showToast(`Review posted for ${newReview.farmerName}.`);
  };

  const handleHelpfulClick = (reviewId: string) => {
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r))
    );
    showToast('Marked review as helpful.');
  };

  const handleOpenVendorReviews = (product: ProduceItem) => {
    setVendorReviewProduct(product);
    setIsVendorReviewsOpen(true);
  };

  const handleScanQRSuccess = (produceId: string) => {
    const found = products.find((p) => p.id === produceId) || products[0];
    setOriginProduce(found);
    setIsOriginModalOpen(true);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter((o) => o.status === 'in_transit').length;

  const renderScreenContent = () => {
    switch (currentScreen) {
      case 's-login':
        return (
          <LoginScreen
            userRole={userRole}
            onSetRole={setUserRole}
            onLogin={handleLogin}
            onNavigate={handleNavigate}
            onOpenLanguage={() => setIsLanguageModalOpen(true)}
            onStartVoice={handleStartVoice}
            currentLanguage={currentLanguage}
            onAddProduct={handleAddProduct}
            onShowToast={showToast}
            products={products}
            registerBackHandler={registerBackHandler}
          />
        );
      case 's-home':
        return (
          <HomeScreen
            products={products}
            cart={cart}
            cartCount={totalCartCount}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onSelectProduct={setSelectedProduct}
            onAddToCart={(p) => handleAddToCart(p, 1)}
            onUpdateQuantity={handleUpdateCartQuantity}
            onOpenOriginModal={handleOpenOriginModal}
            onOpenQRScanner={() => setIsQRScannerOpen(true)}
            onOpenVendorReviews={handleOpenVendorReviews}
            onOpenInstallModal={nativeApp ? undefined : () => setIsInstallModalOpen(true)}
            isOffline={!isOnline}
            isStale={productsStale}
            lastUpdated={productsUpdatedAt}
            onRefreshProducts={() => {
              void refetchProducts();
            }}
          />
        );
      case 's-farmer':
        return (
          <FarmerHubScreen
            dispatches={farmerDispatches}
            onUpdateDispatches={setFarmerDispatches}
            products={products}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onOpenQRScanner={() => setIsQRScannerOpen(true)}
            onOpenOriginModal={handleOpenOriginModal}
            onOpenYieldCalculator={() => setIsYieldCalculatorOpen(true)}
            onOpenMaterialLister={() => setIsMaterialListerOpen(true)}
          />
        );
      case 's-vendor':
        return (
          <VendorHubScreen
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onOpenSupport={() => setIsSupportModalOpen(true)}
            onStartVoice={handleStartVoice}
            onOpenChat={() => setIsChatOpen(true)}
          />
        );
      case 's-ai':
        return (
          <AiDoctorScreen
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onSetDiagnosis={setCurrentDiagnosis}
            onStartVoice={handleStartVoice}
            onShowToast={showToast}
          />
        );
      case 's-result':
        return (
          <DiagnosisResultScreen
            diagnosis={currentDiagnosis}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onAddToCart={(medicine) => handleAddToCart(medicine, 1)}
            onShowToast={showToast}
          />
        );
      case 's-market':
        return (
          <MarketScreen
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onOpenOriginModal={handleOpenOriginModal}
            onOpenQRScanner={() => setIsQRScannerOpen(true)}
            isOffline={!isOnline}
            registerBackHandler={registerBackHandler}
          />
        );
      case 's-buy':
        return (
          <ProductDetailScreen
            product={selectedProduct}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onOpenFarmerChat={handleOpenFarmerChat}
            onOpenOriginModal={handleOpenOriginModal}
            onOpenQRScanner={() => setIsQRScannerOpen(true)}
            onOpenVendorReviews={handleOpenVendorReviews}
            reviews={reviews}
            onAddReview={handleAddReview}
            onHelpfulClick={handleHelpfulClick}
            onShowToast={showToast}
          />
        );
      case 's-sell':
        return (
          <SellProduceScreen
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onAddProduct={handleAddProduct}
            onShowToast={showToast}
            onOpenYieldCalculator={() => setIsYieldCalculatorOpen(true)}
          />
        );
      case 's-cart':
        return (
          <CartScreen
            cart={cart}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onPlaceOrder={handlePlaceOrder}
            onShowToast={showToast}
            registerBackHandler={registerBackHandler}
          />
        );
      case 's-payment':
        return (
          <PaymentMethodScreen
            cart={cart}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onPlaceOrder={handlePlaceOrder}
            onShowToast={showToast}
          />
        );
      case 's-orders':
        return (
          <OrdersScreen
            orders={orders}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onSelectOrder={setSelectedOrder}
            onShowToast={showToast}
            isOffline={!isOnline}
            isStale={ordersStale}
            lastUpdated={ordersUpdatedAt}
            onRefreshOrders={() => {
              void refetchOrders();
            }}
          />
        );
      case 's-track':
        return (
          <TrackOrderScreen
            order={selectedOrder}
            currentLanguage={currentLanguage}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        );
      case 's-profile':
        return (
          <ProfileScreen
            userRole={userRole}
            isDarkMode={isDarkMode}
            currentLanguage={currentLanguage}
            onToggleDarkMode={() => {
              setIsDarkMode((prev) => !prev);
              showToast(!isDarkMode ? 'Dark theme enabled' : 'Light theme enabled');
            }}
            onOpenLanguage={() => setIsLanguageModalOpen(true)}
            onOpenSupport={() => setIsSupportModalOpen(true)}
            onOpenInstallModal={nativeApp ? undefined : () => setIsInstallModalOpen(true)}
            onOpenYieldCalculator={() => setIsYieldCalculatorOpen(true)}
            onOpenMaterialLister={() => setIsMaterialListerOpen(true)}
            onNavigate={handleNavigate}
            onShowToast={showToast}
            onRequestLogout={handleRequestLogout}
          />
        );
      case 's-admin':
        return (
          <AdminDashboardScreen
            onNavigate={handleNavigate}
            onShowToast={showToast}
            currentLanguage={currentLanguage}
          />
        );
      default:
        return (
          <LoginScreen
            userRole={userRole}
            onSetRole={setUserRole}
            onLogin={handleLogin}
            onNavigate={handleNavigate}
            onOpenLanguage={() => setIsLanguageModalOpen(true)}
            onStartVoice={handleStartVoice}
            currentLanguage={currentLanguage}
            onAddProduct={handleAddProduct}
            onShowToast={showToast}
            products={products}
            registerBackHandler={registerBackHandler}
          />
        );
    }
  };

  return (
    <MotionConfig reducedMotion={isLowPowerDevice ? 'always' : 'user'}>
      <AppLoadingScreen
        isVisible={isInitialLoading}
        message={currentLanguage === 'Hindi' ? 'सोइल मेट्स तैयार हो रहा है...' : 'Connecting Farm to Harvest...'}
      />

      <PhoneContainer
        currentScreen={currentScreen}
        userRole={userRole}
        currentLanguage={currentLanguage}
        cartCount={totalCartCount}
        isOnline={isOnline}
        canGoBack={screenHistory.length > 0}
        onGoBack={() => {
          handleBackNavigation();
        }}
        onNavigate={handleNavigate}
        onStartVoice={handleStartVoice}
      >
        {quotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2 text-xs text-center sticky top-0 z-50 shadow-xs flex-shrink-0">
            <span>
              Google Maps Platform quota reached. If you are the app owner, visit{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-950 hover:text-amber-800"
              >
                maps developer site
              </a>{' '}
              for instructions to update your account.
            </span>
          </div>
        )}

        {/* Dynamic Screen Routing with Error Boundary & Smooth Page Slide */}
        <div className="relative flex-1 flex flex-col min-w-0 overflow-x-clip">
          <ErrorBoundary
            resetKey={`${currentScreen}-${screenRetryNonce}`}
            onRetry={() => setScreenRetryNonce((n) => n + 1)}
            title={currentLanguage === 'Hindi' ? 'स्क्रीन लोड नहीं हो सकी' : 'Screen Display Issue'}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={currentScreen}
                initial={{ opacity: 0, x: isLowPowerDevice ? 0 : 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isLowPowerDevice ? 0 : -8 }}
                transition={{ duration: isLowPowerDevice ? 0.12 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="flex-1 flex flex-col w-full overflow-x-clip"
              >
                {renderScreenContent()}
              </motion.div>
            </AnimatePresence>
          </ErrorBoundary>
        </div>

        {/* Persistent App Bottom Nav */}
        <BottomNav
          currentScreen={currentScreen}
          userRole={userRole}
          currentLanguage={currentLanguage}
          isDarkMode={isDarkMode}
          isMoreOpen={isMoreOpen}
          onMoreOpenChange={setIsMoreOpen}
          onNavigate={handleNavigate}
          onOpenSupport={() => setIsSupportModalOpen(true)}
          onToggleDarkMode={() => {
            setIsDarkMode((prev) => !prev);
            showToast(!isDarkMode ? 'Dark theme enabled' : 'Light theme enabled');
          }}
          onOpenLanguage={() => setIsLanguageModalOpen(true)}
          onStartVoice={handleStartVoice}
          onOpenQRScanner={() => setIsQRScannerOpen(true)}
          onOpenInstallModal={nativeApp ? undefined : () => setIsInstallModalOpen(true)}
          onLogout={handleRequestLogout}
          ordersCount={activeOrdersCount}
          cartCount={totalCartCount}
        />

        {/* Global Modals & Overlays */}
        <LanguageModal
          isOpen={isLanguageModalOpen}
          currentLanguage={currentLanguage}
          onClose={() => setIsLanguageModalOpen(false)}
          onSelectLanguage={(lang) => {
            setCurrentLanguage(lang);
            showToast(`Language switched to ${lang}`);
          }}
        />

        <VoiceQueryModal
          isOpen={isVoiceModalOpen}
          context={voiceContext}
          currentLanguage={currentLanguage}
          onClose={() => setIsVoiceModalOpen(false)}
          onShowToast={showToast}
          onSelectOption={(roleStr) => {
            handleLogin(roleStr as UserRole);
            setIsVoiceModalOpen(false);
          }}
        />

        <SupportModal
          isOpen={isSupportModalOpen}
          currentLanguage={currentLanguage}
          onClose={() => setIsSupportModalOpen(false)}
          onOpenChat={() => setIsChatOpen(true)}
          onShowToast={showToast}
        />

        <ProduceOriginModal
          isOpen={isOriginModalOpen}
          produce={originProduce}
          onClose={() => setIsOriginModalOpen(false)}
          onShowToast={showToast}
          onOpenQRScanner={() => setIsQRScannerOpen(true)}
        />

        <CameraQRScannerModal
          isOpen={isQRScannerOpen}
          onClose={() => setIsQRScannerOpen(false)}
          onScanSuccess={handleScanQRSuccess}
          onShowToast={showToast}
          products={products}
        />

        <VendorReviewsModal
          isOpen={isVendorReviewsOpen}
          onClose={() => setIsVendorReviewsOpen(false)}
          produce={vendorReviewProduct || selectedProduct}
          reviews={reviews}
          onAddReview={handleAddReview}
          onHelpfulClick={handleHelpfulClick}
          onShowToast={showToast}
        />

        <PWAInstallModal
          isOpen={isInstallModalOpen}
          onClose={() => setIsInstallModalOpen(false)}
          onShowToast={showToast}
        />

        <YieldPredictionModal
          isOpen={isYieldCalculatorOpen}
          onClose={() => setIsYieldCalculatorOpen(false)}
          onApplyToListing={handleApplyYieldToListing}
          onShowToast={showToast}
        />

        <FarmerMaterialListerModal
          isOpen={isMaterialListerOpen}
          onClose={() => setIsMaterialListerOpen(false)}
          onAddProduct={handleAddProduct}
          onShowToast={showToast}
          existingProducts={products}
        />

        <SignOutConfirmModal
          isOpen={isSignOutConfirmOpen}
          currentLanguage={currentLanguage}
          onCancel={() => setIsSignOutConfirmOpen(false)}
          onConfirm={handleConfirmLogout}
        />

        {currentScreen !== 's-login' && (
          <ChatBotPanel
            isOpen={isChatOpen}
            currentLanguage={currentLanguage}
            onToggle={() => setIsChatOpen((prev) => !prev)}
            onClose={() => {
              setIsChatOpen(false);
              setActiveFarmerChat(undefined);
            }}
            onNavigate={handleNavigate}
            farmerName={activeFarmerChat}
          />
        )}

        <Toast message={toastMessage} />
      </PhoneContainer>
    </MotionConfig>
  );
}

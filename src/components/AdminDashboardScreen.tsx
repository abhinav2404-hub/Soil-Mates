import React, { useState, useEffect } from 'react';
import {
  Users,
  Package,
  ShoppingCart,
  TrendingUp,
  Activity,
  Database,
  Cpu,
  ArrowLeft,
  Search,
  ShieldCheck,
  RefreshCw,
  Sparkles,
  Code,
  FileText,
  Download,
  Copy,
  Terminal,
  Check
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { ScreenId, SupportedLanguage } from '../types';
import { t } from '../services/i18n';
import {
  TactileButton,
  TactileCard,
  TACTILE_TAP_TRANSITION,
  TACTILE_WHILE_TAP,
  ICON_BOUNCE_WHILE_TAP
} from './MotionPrimitives';

interface AdminDashboardScreenProps {
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
  currentLanguage?: SupportedLanguage;
}

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  onNavigate,
  onShowToast,
  currentLanguage = 'English'
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'products' | 'orders' | 'health' | 'ide'>('overview');
  const [selectedIdeFile, setSelectedIdeFile] = useState<string>('scripts/build-apk.ts');
  const [copiedIde, setCopiedIde] = useState<boolean>(false);
  const [stats, setStats] = useState<any>(null);
  const [systemHealth, setSystemHealth] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [ordersList, setOrdersList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const isHindi = currentLanguage === 'Hindi';

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, usersRes, ordersRes, productsRes]: any[] = await Promise.all([
        api.getAdminStats().catch(() => ({ success: false })),
        api.getAdminUsers().catch(() => ({ success: false })),
        api.getAdminOrders().catch(() => ({ success: false })),
        api.getProducts().catch(() => ({ success: false }))
      ]);

      if (statsRes && statsRes.success && statsRes.stats) {
        setStats(statsRes.stats);
        setSystemHealth(statsRes.systemHealth);
      } else {
        setStats({
          totalUsers: 14,
          totalFarmers: 6,
          totalVendors: 3,
          totalBuyers: 4,
          totalAdmins: 1,
          totalProducts: 8,
          totalOrders: 12,
          pendingOrders: 3,
          completedOrders: 9,
          grossRevenue: 48500,
          diagnosisCount: 38
        });
        setSystemHealth({
          uptimeSeconds: 3600,
          nodeVersion: 'v22.x',
          database: 'Hybrid Store (Operational)',
          memoryRssMb: 85,
          heapUsedMb: 42,
          aiConfigured: true,
          status: 'HEALTHY'
        });
      }

      if (usersRes.success && Array.isArray(usersRes.data)) setUsersList(usersRes.data);
      if (ordersRes.success && Array.isArray(ordersRes.data)) setOrdersList(ordersRes.data);
      if (productsRes.success && Array.isArray(productsRes.data)) setProductsList(productsRes.data);
    } catch (err) {
      console.warn('[AdminDashboard] Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const revenueTrendData = [
    { day: 'Mon', revenue: 7400 },
    { day: 'Tue', revenue: 9200 },
    { day: 'Wed', revenue: 6100 },
    { day: 'Thu', revenue: 11500 },
    { day: 'Fri', revenue: 14200 },
    { day: 'Sat', revenue: 18600 },
    { day: 'Sun', revenue: 16800 }
  ];

  const categoryShareData = [
    { name: 'Vegetables', value: 45, color: '#347A45' },
    { name: 'Grains', value: 35, color: '#D99B36' },
    { name: 'Herbs', value: 12, color: '#183D2A' },
    { name: 'Inputs', value: 8, color: '#5C4B3B' }
  ];

  const filteredUsers = usersList.filter(
    (u) =>
      !searchTerm ||
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.role?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col bg-[var(--cream)] text-[var(--text)] overflow-x-hidden">
      {/* Header */}
      <div className="bg-[#183D2A] text-white border-b border-white/10">
        <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <TactileButton
              onClick={() => onNavigate('s-home')}
              className="min-h-[48px] min-w-[48px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer shrink-0"
              title="Go to Marketplace"
              aria-label="Go to Marketplace"
            >
              <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                <ArrowLeft className="w-4 h-4" />
              </motion.span>
            </TactileButton>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#D99B36] shrink-0" />
                <h1 className="font-serif-soil text-lg sm:text-xl font-bold text-white truncate">
                  {t(currentLanguage, 'adminTitle')}
                </h1>
              </div>
              <p className="text-xs text-[#F8F6EF]/80 truncate">{t(currentLanguage, 'adminSub')}</p>
            </div>
          </div>

          <TactileButton
            onClick={loadAdminData}
            className="w-full sm:w-auto min-h-[48px] px-4 rounded-xl bg-[#347A45] hover:bg-[#2A6839] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </motion.span>
            <span>{t(currentLanguage, 'refresh')}</span>
          </TactileButton>
        </div>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-5 pb-6 space-y-4 sm:space-y-5">
        {/* Swipeable Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1.5 border-b border-[var(--border)] -mx-3.5 px-3.5 sm:mx-0 sm:px-0">
          {[
            { id: 'overview', label: t(currentLanguage, 'adminTabOverview'), icon: Activity },
            { id: 'users', label: t(currentLanguage, 'adminTabUsers'), icon: Users },
            { id: 'products', label: t(currentLanguage, 'adminTabProducts'), icon: Package },
            { id: 'orders', label: t(currentLanguage, 'adminTabOrders'), icon: ShoppingCart },
            { id: 'health', label: t(currentLanguage, 'adminTabHealth'), icon: Cpu },
            { id: 'ide', label: isHindi ? 'IDE व APK' : 'IDE & APK', icon: Code }
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <TactileButton
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`min-h-[48px] px-3.5 py-2 rounded-xl border text-sm sm:text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  isActive
                    ? 'bg-[#183D2A] text-white border-[#183D2A] shadow-xs'
                    : 'bg-[var(--white)] text-[var(--text2)] border-[var(--border)] hover:text-[var(--text)]'
                }`}
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Icon className="w-4 h-4" />
                </motion.span>
                <span>{tab.label}</span>
              </TactileButton>
            );
          })}
        </div>

        {isLoading && (
          <div className="rounded-xl bg-[var(--leaf-pale)] border border-[#347A45]/25 px-4 py-3 flex items-center gap-2.5 text-sm font-medium text-[var(--leaf)]">
            <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
            <span>{isHindi ? 'प्रशासन डेटा लोड हो रहा है...' : 'Syncing live marketplace records...'}</span>
          </div>
        )}

        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-4 sm:space-y-5">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
              <TactileCard className="p-3.5 sm:p-4 rounded-2xl bg-[var(--white)] border border-[var(--border)] cursor-pointer">
                <div className="flex items-center justify-between text-xs text-[var(--text3)] gap-1">
                  <span className="truncate">{t(currentLanguage, 'grossSales')}</span>
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    <TrendingUp className="w-4 h-4 text-[var(--leaf)]" />
                  </motion.span>
                </div>
                <div className="font-serif-soil text-xl sm:text-2xl font-bold text-[var(--text)] mt-1 tabular-nums truncate">
                  ₹{(stats?.grossRevenue || 48500).toLocaleString('en-IN')}
                </div>
                <span className="text-xs font-semibold text-[var(--leaf)] block truncate">
                  {isHindi ? 'बाज़ार कुल' : 'Marketplace total'}
                </span>
              </TactileCard>

              <TactileCard className="p-3.5 sm:p-4 rounded-2xl bg-[var(--white)] border border-[var(--border)] cursor-pointer">
                <div className="flex items-center justify-between text-xs text-[var(--text3)] gap-1">
                  <span className="truncate">{t(currentLanguage, 'totalUsers')}</span>
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    <Users className="w-4 h-4 text-[var(--leaf)]" />
                  </motion.span>
                </div>
                <div className="font-serif-soil text-xl sm:text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
                  {stats?.totalUsers || 14}
                </div>
                <span className="text-xs text-[var(--text3)] tabular-nums block truncate">
                  {stats?.totalFarmers || 6} {t(currentLanguage, 'farmers')} · {stats?.totalVendors || 3} {t(currentLanguage, 'vendors')}
                </span>
              </TactileCard>

              <TactileCard className="p-3.5 sm:p-4 rounded-2xl bg-[var(--white)] border border-[var(--border)] cursor-pointer">
                <div className="flex items-center justify-between text-xs text-[var(--text3)] gap-1">
                  <span className="truncate">{t(currentLanguage, 'totalOrders')}</span>
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    <ShoppingCart className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                </div>
                <div className="font-serif-soil text-xl sm:text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
                  {stats?.totalOrders || 12}
                </div>
                <span className="text-xs font-semibold text-[var(--amber-dark)] tabular-nums block truncate">
                  {stats?.pendingOrders || 3} {t(currentLanguage, 'pendingFulfillment')}
                </span>
              </TactileCard>

              <TactileCard className="p-3.5 sm:p-4 rounded-2xl bg-[var(--white)] border border-[var(--border)] cursor-pointer">
                <div className="flex items-center justify-between text-xs text-[var(--text3)] gap-1">
                  <span className="truncate">{t(currentLanguage, 'aiCropScans')}</span>
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    <Sparkles className="w-4 h-4 text-[var(--leaf)]" />
                  </motion.span>
                </div>
                <div className="font-serif-soil text-xl sm:text-2xl font-bold text-[var(--text)] mt-1 tabular-nums">
                  {stats?.diagnosisCount || 38}
                </div>
                <span className="text-xs font-semibold text-[var(--leaf)] block truncate">
                  {isHindi ? 'फसल डॉक्टर जांच' : 'Crop Doctor scans'}
                </span>
              </TactileCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
              {/* Bar Chart sized safely for 360px phones */}
              <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-[var(--white)] border border-[var(--border)]">
                <div className="mb-3">
                  <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                    {isHindi ? '7-दिवसीय बिक्री ग्राफ' : '7-Day Order Volume'}
                  </h3>
                  <p className="text-sm text-[var(--text3)]">
                    {isHindi ? 'दैनिक लेन-देन सारांश' : 'Daily farmgate order trend'}
                  </p>
                </div>
                <div className="h-52 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={revenueTrendData}
                      margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="day" stroke="var(--text3)" fontSize={11} interval={0} />
                      <YAxis
                        stroke="var(--text3)"
                        fontSize={11}
                        width={44}
                        tickFormatter={(v) => `₹${Math.round(Number(v) / 1000)}k`}
                      />
                      <Tooltip
                        formatter={(val: any) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']}
                        contentStyle={{
                          backgroundColor: 'var(--white)',
                          borderColor: 'var(--border)',
                          color: 'var(--text)',
                          borderRadius: '10px',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="revenue" fill="#347A45" radius={[6, 6, 0, 0]} name="Revenue (₹)" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Pie Chart fitted for 360px phones */}
              <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-[var(--white)] border border-[var(--border)] flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-serif-soil text-base font-bold text-[var(--text)]">
                    {isHindi ? 'श्रेणी हिस्सेदारी' : 'Category Share'}
                  </h3>
                  <div className="h-44 w-full mt-2 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoryShareData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={28}
                          outerRadius={54}
                        >
                          {categoryShareData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {categoryShareData.map((item) => (
                      <div key={item.name} className="flex items-center gap-2 text-xs text-[var(--text2)] min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate">{item.name}</span>
                        <span className="font-bold text-[var(--text)] ml-auto tabular-nums shrink-0">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <TactileButton
                    onClick={() => setActiveTab('orders')}
                    className="min-h-[48px] px-3 rounded-xl bg-[var(--cream2)] hover:bg-[var(--leaf-pale)] text-xs font-bold text-[var(--text)] cursor-pointer flex items-center justify-center"
                  >
                    {t(currentLanguage, 'reviewOrders')}
                  </TactileButton>
                  <TactileButton
                    onClick={() => setActiveTab('users')}
                    className="min-h-[48px] px-3 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-xs font-bold cursor-pointer flex items-center justify-center"
                  >
                    {t(currentLanguage, 'verifyFarmers')}
                  </TactileButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text3)]" />
              <input
                type="text"
                placeholder={isHindi ? 'नाम, भूमिका या ईमेल से खोजें...' : 'Search users by name, role, or email...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-h-[48px] bg-[var(--white)] border border-[var(--border)] rounded-xl pl-10 pr-4 text-base sm:text-sm text-[var(--text)] placeholder:text-[var(--text3)] focus:outline-none focus:border-[#347A45]"
              />
            </div>

            {filteredUsers.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[var(--white)] border border-[var(--border)] text-center text-sm text-[var(--text3)]">
                {isHindi ? 'कोई उपयोगकर्ता नहीं मिला।' : 'No matching user accounts found.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredUsers.map((u, i) => (
                  <TactileCard
                    key={u.id || i}
                    className="p-4 rounded-2xl bg-[var(--white)] border border-[var(--border)] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[var(--text)] truncate">{u.name}</span>
                        <span className="text-xs uppercase px-2 py-0.5 rounded-md font-bold bg-[var(--leaf-pale)] text-[var(--leaf)] shrink-0">
                          {u.role}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text2)] truncate mt-0.5">{u.email}</p>
                      <p className="text-xs text-[var(--text3)]">{u.location || 'India'}</p>
                    </div>
                    <TactileButton
                      onClick={() => onShowToast(`Account ${u.name} audited`)}
                      className="min-h-[48px] px-3.5 rounded-xl bg-[var(--cream2)] hover:bg-[var(--leaf-pale)] text-xs font-bold text-[var(--text)] shrink-0 cursor-pointer flex items-center"
                    >
                      {t(currentLanguage, 'audit')}
                    </TactileButton>
                  </TactileCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text3)] tabular-nums">
                {productsList.length} {isHindi ? 'सक्रिय लिस्टिंग' : 'Active Listings'}
              </span>
              <TactileButton
                onClick={() => onNavigate('s-sell')}
                className="min-h-[48px] px-4 rounded-xl bg-[#183D2A] text-white font-bold text-sm sm:text-xs cursor-pointer flex items-center"
              >
                + {isHindi ? 'नई लिस्टिंग' : 'Add Listing'}
              </TactileButton>
            </div>
            {productsList.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[var(--white)] border border-[var(--border)] text-center text-sm text-[var(--text3)]">
                {isHindi ? 'कोई उत्पाद सूचीबद्ध नहीं है।' : 'No produce listings found.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {productsList.map((p) => (
                  <TactileCard
                    key={p.id}
                    className="p-4 rounded-2xl bg-[var(--white)] border border-[var(--border)] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl shrink-0">{p.emoji || '🌾'}</span>
                      <div className="min-w-0">
                        <h4 className="text-sm font-bold text-[var(--text)] truncate">{p.name}</h4>
                        <p className="text-xs text-[var(--leaf)] font-semibold tabular-nums">
                          ₹{p.price || p.pricePerKg}/{p.unit} · {p.quantity || p.availableKg} {p.unit}
                        </p>
                        <p className="text-xs text-[var(--text3)] truncate">
                          {p.farmName} · {p.location}
                        </p>
                      </div>
                    </div>
                    <TactileButton
                      onClick={() => onShowToast(`Inspected ${p.name}`)}
                      className="min-h-[48px] px-3.5 rounded-xl bg-[var(--cream2)] text-xs font-bold text-[var(--text)] shrink-0 cursor-pointer flex items-center"
                    >
                      {t(currentLanguage, 'inspect')}
                    </TactileButton>
                  </TactileCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-[var(--text3)] tabular-nums">
              {ordersList.length} {isHindi ? 'ऑर्डर' : 'Farmgate Orders'}
            </div>
            {ordersList.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[var(--white)] border border-[var(--border)] text-center text-sm text-[var(--text3)]">
                {isHindi ? 'कोई ऑर्डर उपलब्ध नहीं है।' : 'No orders placed yet.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {ordersList.map((ord) => (
                  <TactileCard
                    key={ord.id}
                    className="p-4 rounded-2xl bg-[var(--white)] border border-[var(--border)] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-sm font-bold text-[var(--text)]">
                          Order {ord.orderNumber}
                        </span>
                        <p className="text-xs text-[var(--text3)] truncate">Buyer: {ord.buyerName}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-bold text-[var(--leaf)] tabular-nums">
                          ₹{ord.total}
                        </span>
                        <span className="block text-xs uppercase font-bold text-[var(--amber-dark)]">
                          {ord.orderStatus}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[var(--cream2)] text-sm text-[var(--text2)]">
                      {ord.items?.map((it: any) => `${it.quantity}x ${it.name}`).join(', ') || 'Produce order'}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--border)] text-xs">
                      <span className="text-[var(--text3)]">
                        Escrow: {ord.paymentStatus || 'ESCROW_LOCKED'}
                      </span>
                      {ord.orderStatus !== 'DELIVERED' && (
                        <TactileButton
                          onClick={async () => {
                            await api.updateOrderStatus(ord.id, 'DELIVERED');
                            onShowToast(`Order ${ord.orderNumber} marked Delivered`);
                            loadAdminData();
                          }}
                          className="min-h-[48px] px-3.5 rounded-xl bg-[#183D2A] hover:bg-[#347A45] text-white text-xs font-bold cursor-pointer flex items-center"
                        >
                          {t(currentLanguage, 'markDelivered')}
                        </TactileButton>
                      )}
                    </div>
                  </TactileCard>
                ))}
              </div>
            )}
          </div>
        )}

        {/* HEALTH */}
        {activeTab === 'health' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TactileCard className="p-5 rounded-2xl bg-[var(--white)] border border-[var(--border)] space-y-2 cursor-pointer">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    <Database className="w-4 h-4 text-[var(--leaf)]" />
                  </motion.span>
                  <span>{t(currentLanguage, 'databaseStorage')}</span>
                </span>
                <span className="text-xs font-bold text-[var(--leaf)]">
                  {systemHealth?.database || 'Hybrid Store'}
                </span>
              </div>
              <p className="text-sm text-[var(--text2)] leading-relaxed">
                Supports MongoDB via Mongoose with automatic in-memory fallback in sandboxed runtimes.
              </p>
            </TactileCard>

            <TactileCard className="p-5 rounded-2xl bg-[var(--white)] border border-[var(--border)] space-y-2 cursor-pointer">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[var(--text)] flex items-center gap-2">
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex shrink-0">
                    <Sparkles className="w-4 h-4 text-[#D99B36]" />
                  </motion.span>
                  <span>{t(currentLanguage, 'geminiAI')}</span>
                </span>
                <span className="text-xs font-bold text-[var(--leaf)]">
                  {systemHealth?.aiConfigured ? 'Server API Ready' : 'Knowledge Fallback'}
                </span>
              </div>
              <p className="text-sm text-[var(--text2)] leading-relaxed">
                Runs server-side via @google/genai TypeScript SDK so API keys stay strictly on the backend.
              </p>
            </TactileCard>
          </div>
        )}

        {/* IN-APP IDE & APK EXPORT */}
        {activeTab === 'ide' && (
          <div className="space-y-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#183D2A] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-serif-soil text-base font-bold text-white">Capacitor Android & iOS Builds</span>
                  <span className="text-xs font-bold text-[#D99B36]">Gradle + Xcode</span>
                </div>
                <p className="text-sm text-[#F8F6EF]/85 mt-1">
                  Compile real Android APKs locally with <code className="text-[#D99B36]">npm run build:apk:debug</code> or via GitHub Actions CI (<code className="text-[#D99B36]">.github/workflows/build-apk.yml</code>).
                </p>
              </div>
              <TactileButton
                onClick={() => {
                  navigator.clipboard?.writeText('npm run build && npx cap sync android && npm run build:apk:debug');
                  onShowToast('Copied Android Gradle build command!');
                }}
                className="w-full sm:w-auto min-h-[48px] px-4 py-2.5 rounded-xl bg-[#D99B36] hover:bg-[#c58a2b] text-[#183D2A] font-bold text-sm flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                  <Copy className="w-4 h-4" />
                </motion.span>
                <span>Copy Gradle Build CLI</span>
              </TactileButton>
            </div>

            <div className="p-4 rounded-2xl bg-[#111D16] border border-[#2A4032] text-white space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Terminal className="w-4 h-4 text-[#63B376] shrink-0" />
                  <span className="text-sm font-bold truncate">Project Source Inspector</span>
                </div>
                <TactileButton
                  onClick={() => {
                    const snippet = getIdeFileContent(selectedIdeFile);
                    navigator.clipboard.writeText(snippet);
                    setCopiedIde(true);
                    onShowToast(`Copied ${selectedIdeFile}`);
                    setTimeout(() => setCopiedIde(false), 2000);
                  }}
                  className="min-h-[48px] px-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                    {copiedIde ? <Check className="w-3.5 h-3.5 text-[#63B376]" /> : <Copy className="w-3.5 h-3.5" />}
                  </motion.span>
                  <span>{copiedIde ? 'Copied' : 'Copy Code'}</span>
                </TactileButton>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-xs">
                {[
                  'scripts/build-apk.ts',
                  'server.ts',
                  'android/app/build.gradle',
                  'service.yaml',
                  'Dockerfile',
                  'package.json'
                ].map((filePath) => (
                  <TactileButton
                    key={filePath}
                    onClick={() => setSelectedIdeFile(filePath)}
                    className={`min-h-[48px] px-3 rounded-xl border whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      selectedIdeFile === filePath
                        ? 'bg-[#347A45] text-white border-[#63B376] font-bold'
                        : 'bg-white/5 text-white/75 border-white/10 hover:text-white'
                    }`}
                  >
                    <motion.span whileTap={ICON_BOUNCE_WHILE_TAP} className="inline-flex">
                      <FileText className="w-3.5 h-3.5" />
                    </motion.span>
                    <span>{filePath}</span>
                  </TactileButton>
                ))}
              </div>

              <div className="rounded-xl bg-black/40 border border-white/10 p-3.5 font-mono text-xs leading-relaxed text-[#8FD49E] overflow-x-auto max-h-72">
                <pre className="whitespace-pre">{getIdeFileContent(selectedIdeFile)}</pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

function getIdeFileContent(filePath: string): string {
  switch (filePath) {
    case 'scripts/build-apk.ts':
      return `// Real Capacitor 8 + Gradle Android APK Builder
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

// Runs: npm run build -> npx cap sync android -> ./android/gradlew assembleDebug
// Requires JDK 17+ and Android SDK (ANDROID_HOME) configured locally or in CI.`;
    case 'server.ts':
      return `import express from 'express';
import path from 'path';
import { createExpressApp } from './server/src/app';

const app = createExpressApp();
const PORT = parseInt(process.env.PORT || '3000', 10);
app.listen(PORT, '0.0.0.0', () => console.log('Serving on port', PORT));`;
    case 'android/app/build.gradle':
      return `android {
    namespace = "com.soilmates.app"
    compileSdk = 36
    buildTypes {
        release {
            minifyEnabled true
            shrinkResources true
        }
    }
}`;
    case 'service.yaml':
      return `apiVersion: serving.knative.dev/v1
kind: Service
metadata:
  name: soil-mates-platform`;
    case 'Dockerfile':
      return `FROM node:22-bookworm-slim AS base
WORKDIR /app
COPY . .
RUN npm run build
CMD ["npm", "start"]`;
    case 'package.json':
      return `{
  "name": "soil-mates-platform",
  "scripts": {
    "dev": "tsx server.ts",
    "build": "vite build",
    "start": "node server.ts"
  }
}`;
    default:
      return '// File loaded in Soil Mates Workspace';
  }
}

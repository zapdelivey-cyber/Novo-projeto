import React, { useState, useEffect, createContext, useContext } from 'react';
import './App.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import DigitalMenu from './DigitalMenu';
import { ChefHat, Zap, Home, ShoppingCart, Package, Tag, Plus, Settings, 
         ChevronLeft, ChevronRight, Search, Sun, Moon, Waves, Bell, User,
         Menu, X, TrendingUp, DollarSign, ShoppingBag, Clock, ExternalLink } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Theme Context
const ThemeContext = createContext();

// Auth Context
const AuthContext = createContext();

// Authentication Component
const Login = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [restaurantSubdomain, setRestaurantSubdomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = isRegistering ? '/auth/register' : '/auth/login';
      const data = isRegistering ? {
        email,
        password,
        restaurant_name: restaurantName,
        restaurant_subdomain: restaurantSubdomain
      } : { email, password };

      const response = await axios.post(`${API}${endpoint}`, data);
      localStorage.setItem('token', response.data.access_token);
      localStorage.setItem('restaurant', JSON.stringify(response.data.restaurant));
      localStorage.setItem('user', JSON.stringify(response.data.user));
      onLogin(response.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Erro ao fazer login/cadastro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen login-container">
      <div className="login-content">
        <div className="login-card">
          <div className="login-header">
            <div className="logo-container">
              <div className="logo-icon-wrapper">
                <ChefHat className="logo-icon" />
                <Zap className="logo-accent" />
              </div>
            </div>
            <h1 className="logo-text">MenuManager</h1>
            <p className="logo-subtitle">Painel Digital</p>
            <div className="header-divider"></div>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                placeholder="Digite seu email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Senha</label>
              <input
                type="password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="form-input"
              />
            </div>

            {isRegistering && (
              <>
                <div className="form-group">
                  <label className="form-label">Nome do Restaurante</label>
                  <input
                    type="text"
                    placeholder="Ex: Pizzaria do João"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    required
                    className="form-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Subdomínio</label>
                  <input
                    type="text"
                    placeholder="Ex: pizzariadojoao"
                    value={restaurantSubdomain}
                    onChange={(e) => setRestaurantSubdomain(e.target.value)}
                    required
                    className="form-input"
                  />
                  <span className="form-hint">Será usado em: {restaurantSubdomain}.menumanager.com</span>
                </div>
              </>
            )}

            {error && <div className="error-message">{error}</div>}

            <button type="submit" disabled={loading} className="submit-button">
              {loading ? (
                <div className="loading-spinner">
                  <div className="spinner"></div>
                  <span>Carregando...</span>
                </div>
              ) : (
                <>
                  {isRegistering ? 'Criar Conta' : 'Entrar'}
                  <ChevronRight className="button-arrow" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsRegistering(!isRegistering)}
              className="toggle-button"
            >
              {isRegistering ? 'Já tem conta? Faça login' : 'Não tem conta? Cadastre-se'}
            </button>
          </form>
        </div>

        <div className="login-features">
          <h3>Gerencie seu restaurante com facilidade</h3>
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon">
                <Package />
              </div>
              <span>Cardápio Digital</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <ShoppingCart />
              </div>
              <span>Pedidos Online</span>
            </div>
            <div className="feature-item">
              <div className="feature-icon">
                <TrendingUp />
              </div>
              <span>Relatórios</span>
            </div>
          </div>
        </div>
      </div>

      <div className="floating-elements">
        <div className="float-circle float-1"></div>
        <div className="float-circle float-2"></div>
        <div className="float-circle float-3"></div>
      </div>
    </div>
  );
};

// Dashboard Component
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const { token } = useContext(AuthContext);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API}/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    fetchStats();
  }, [token]);

  if (!stats) return (
    <div className="dashboard-loading">
      <div className="loading-spinner">
        <div className="spinner"></div>
        <span>Carregando dashboard...</span>
      </div>
    </div>
  );

  return (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Visão geral do seu restaurante</p>
        </div>
      </div>
      
      <div className="stats-grid">
        <div className="stat-card stat-card-1">
          <div className="stat-header">
            <div className="stat-icon">
              <ShoppingCart />
            </div>
            <div className="stat-trend">
              <span className="trend-up">+12%</span>
            </div>
          </div>
          <div className="stat-content">
            <h3>Pedidos Hoje</h3>
            <p className="stat-number">{stats.today_orders}</p>
            <span className="stat-description">desde ontem</span>
          </div>
        </div>

        <div className="stat-card stat-card-2">
          <div className="stat-header">
            <div className="stat-icon">
              <DollarSign />
            </div>
            <div className="stat-trend">
              <span className="trend-up">+8%</span>
            </div>
          </div>
          <div className="stat-content">
            <h3>Faturamento</h3>
            <p className="stat-number">R$ {stats.today_revenue.toFixed(2)}</p>
            <span className="stat-description">hoje</span>
          </div>
        </div>

        <div className="stat-card stat-card-3">
          <div className="stat-header">
            <div className="stat-icon">
              <Package />
            </div>
            <div className="stat-trend">
              <span className="trend-neutral">—</span>
            </div>
          </div>
          <div className="stat-content">
            <h3>Produtos Ativos</h3>
            <p className="stat-number">{stats.active_products}</p>
            <span className="stat-description">no cardápio</span>
          </div>
        </div>

        <div className="stat-card stat-card-4">
          <div className="stat-header">
            <div className="stat-icon">
              <Clock />
            </div>
            <div className="stat-trend">
              <span className="trend-down">-3</span>
            </div>
          </div>
          <div className="stat-content">
            <h3>Pedidos Pendentes</h3>
            <p className="stat-number">{stats.pending_orders}</p>
            <span className="stat-description">aguardando</span>
          </div>
        </div>
      </div>

      <div className="dashboard-actions">
        <div className="action-card">
          <h3>Últimos Pedidos</h3>
          <p>Acompanhe os pedidos em tempo real</p>
          <button className="action-button secondary">Ver Pedidos</button>
        </div>
        
        <div className="action-card">
          <h3>Gerenciar Produtos</h3>
          <p>Adicione ou edite itens do seu cardápio</p>
          <button className="action-button secondary">Gerenciar</button>
        </div>
      </div>
    </div>
  );
};

// Pedidos Component
const Pedidos = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ pending: 0, preparing: 0, ready: 0, completed: 0 });
  const { token } = useContext(AuthContext);

  // Fetch orders
  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/orders/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Update order status
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`${API}/orders/${orderId}/status`, 
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      await fetchOrders();
      await fetchStats();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  // Initial load
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchOrders(), fetchStats()]);
      setLoading(false);
    };
    loadData();
  }, [token]);

  // Real-time updates (polling every 30 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchOrders();
      fetchStats();
    }, 30000);

    return () => clearInterval(interval);
  }, [token]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'accepted': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'preparing': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'ready': return 'bg-green-100 text-green-800 border-green-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'accepted': return 'Aceito';
      case 'preparing': return 'Preparando';
      case 'ready': return 'Pronto';
      case 'completed': return 'Entregue';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const getNextStatusActions = (status) => {
    switch (status) {
      case 'pending':
        return [
          { status: 'accepted', label: 'Aceitar', color: 'bg-blue-500 hover:bg-blue-600' },
          { status: 'cancelled', label: 'Cancelar', color: 'bg-red-500 hover:bg-red-600' }
        ];
      case 'accepted':
        return [
          { status: 'preparing', label: 'Preparar', color: 'bg-orange-500 hover:bg-orange-600' }
        ];
      case 'preparing':
        return [
          { status: 'ready', label: 'Pronto', color: 'bg-green-500 hover:bg-green-600' }
        ];
      case 'ready':
        return [
          { status: 'completed', label: 'Entregue', color: 'bg-gray-500 hover:bg-gray-600' }
        ];
      default:
        return [];
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (loading) {
    return (
      <div className="page-content">
        <div className="dashboard-loading">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <span>Carregando pedidos...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-content">
      <div className="dashboard-header">
        <div>
          <h1 className="page-title">Pedidos</h1>
          <p className="page-subtitle">Gerencie seus pedidos em tempo real</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        <div className="stat-card stat-card-1">
          <div className="stat-header">
            <div className="stat-icon">
              <Clock />
            </div>
          </div>
          <div className="stat-content">
            <h3>Pendentes</h3>
            <p className="stat-number">{stats.pending}</p>
          </div>
        </div>

        <div className="stat-card stat-card-2">
          <div className="stat-header">
            <div className="stat-icon">
              <Package />
            </div>
          </div>
          <div className="stat-content">
            <h3>Preparando</h3>
            <p className="stat-number">{stats.preparing}</p>
          </div>
        </div>

        <div className="stat-card stat-card-3">
          <div className="stat-header">
            <div className="stat-icon">
              <ShoppingCart />
            </div>
          </div>
          <div className="stat-content">
            <h3>Prontos</h3>
            <p className="stat-number">{stats.ready}</p>
          </div>
        </div>

        <div className="stat-card stat-card-4">
          <div className="stat-header">
            <div className="stat-icon">
              <TrendingUp />
            </div>
          </div>
          <div className="stat-content">
            <h3>Entregues</h3>
            <p className="stat-number">{stats.completed}</p>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-var(--text-secondary) mb-2">Nenhum pedido encontrado</h3>
            <p className="text-var(--text-muted)">Os pedidos aparecerão aqui em tempo real</p>
          </div>
        ) : (
          orders.map(order => (
            <div key={order.id} className="glass-effect interactive-card rounded-xl p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Order Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <h3 className="text-xl font-bold text-var(--text-primary)">
                      Pedido {order.order_number}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.status)}`}>
                      {getStatusLabel(order.status)}
                    </span>
                    <span className="text-sm text-var(--text-muted)">
                      {formatTime(order.created_at)}
                    </span>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-var(--text-secondary)">
                        <strong>Cliente:</strong> {order.customer_name}
                      </p>
                      <p className="text-var(--text-secondary)">
                        <strong>WhatsApp:</strong> {order.customer_whatsapp}
                      </p>
                      <p className="text-var(--text-secondary)">
                        <strong>Total:</strong> R$ {order.total.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-var(--text-secondary)">
                        <strong>Entrega:</strong> {order.delivery_type === 'delivery' ? 'Delivery' : 'Retirada'}
                      </p>
                      {order.delivery_type === 'delivery' && order.delivery_address && (
                        <p className="text-var(--text-secondary)">
                          <strong>Endereço:</strong> {order.delivery_address.street}, {order.delivery_address.number} - {order.delivery_address.neighborhood}
                        </p>
                      )}
                      <p className="text-var(--text-secondary)">
                        <strong>Pagamento:</strong> {order.payment_method === 'money' ? 'Dinheiro' : order.payment_method === 'pix' ? 'PIX' : 'Cartão'}
                      </p>
                    </div>
                  </div>

                  {/* Order Items */}
                  <div className="mb-4">
                    <h4 className="font-medium text-var(--text-primary) mb-2">Itens:</h4>
                    <div className="space-y-1">
                      {order.items.map((item, index) => (
                        <div key={index} className="text-sm text-var(--text-secondary)">
                          • {item.quantity}x {item.name} - R$ {(item.price * item.quantity).toFixed(2)}
                          {item.extras && item.extras.length > 0 && (
                            <div className="ml-4">
                              {item.extras.map((extra, extraIndex) => (
                                <div key={extraIndex} className="text-var(--text-muted)">
                                  - {extra.quantity}x {extra.name}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.observations && (
                    <div className="mb-4">
                      <h4 className="font-medium text-var(--text-primary) mb-1">Observações:</h4>
                      <p className="text-sm text-var(--text-secondary)">{order.observations}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap gap-2">
                  {getNextStatusActions(order.status).map(action => (
                    <button
                      key={action.status}
                      onClick={() => updateOrderStatus(order.id, action.status)}
                      className={`px-4 py-2 rounded-lg text-white font-medium transition-colors ${action.color}`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Simple placeholder components for other sections
const Produtos = () => <div className="page-content"><h1 className="page-title">Produtos</h1><p>Funcionalidade em desenvolvimento...</p></div>;
const Categorias = () => <div className="page-content"><h1 className="page-title">Categorias</h1><p>Funcionalidade em desenvolvimento...</p></div>;
const Adicionais = () => <div className="page-content"><h1 className="page-title">Adicionais</h1><p>Funcionalidade em desenvolvimento...</p></div>;
const Configuracoes = () => <div className="page-content"><h1 className="page-title">Configurações</h1><p>Funcionalidade em desenvolvimento...</p></div>;

// Main App Component
const MenuManager = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme, setTheme } = useContext(ThemeContext);
  const { restaurant, logout } = useContext(AuthContext);

  const openDigitalMenu = () => {
    const menuUrl = `${window.location.origin}/cardapio/${restaurant?.subdomain || 'demo'}`;
    window.open(menuUrl, '_blank');
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, component: Dashboard },
    { id: 'pedidos', label: 'Pedidos', icon: ShoppingCart, component: Pedidos },
    { id: 'produtos', label: 'Produtos', icon: Package, component: Produtos },
    { id: 'categorias', label: 'Categorias', icon: Tag, component: Categorias },
    { id: 'adicionais', label: 'Adicionais', icon: Plus, component: Adicionais },
    { 
      id: 'cardapio-digital', 
      label: 'Cardápio Digital', 
      icon: ExternalLink, 
      action: openDigitalMenu,
      isExternal: true 
    },
    { id: 'configuracoes', label: 'Configurações', icon: Settings, component: Configuracoes },
  ];

  const currentComponent = menuItems.find(item => item.id === currentPage)?.component || Dashboard;
  const CurrentPageComponent = currentComponent;

  const themeOptions = [
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'ocean', label: 'Ocean Breeze', icon: Waves },
  ];

  return (
    <div className={`app-container theme-${theme}`}>
      {/* Sidebar */}
      <div className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo-container">
            <ChefHat className="logo-icon" />
            <Zap className="logo-accent" />
          </div>
          {!sidebarCollapsed && (
            <div className="logo-text-container">
              <h1 className="logo-text">MenuManager</h1>
              <p className="logo-subtitle">Painel Digital</p>
            </div>
          )}
        </div>

        <button 
          className="collapse-button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          {sidebarCollapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.isExternal) {
                    item.action();
                  } else {
                    setCurrentPage(item.id);
                  }
                  setMobileMenuOpen(false);
                }}
                className={`nav-item ${currentPage === item.id && !item.isExternal ? 'active' : ''} ${item.isExternal ? 'external' : ''}`}
                title={sidebarCollapsed ? item.label : ''}
              >
                <Icon className="nav-icon" />
                {!sidebarCollapsed && <span className="nav-label">{item.label}</span>}
                {item.isExternal && !sidebarCollapsed && <ExternalLink className="external-icon" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Menu Backdrop */}
      {mobileMenuOpen && <div className="mobile-backdrop" onClick={() => setMobileMenuOpen(false)} />}

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <button 
              className="mobile-menu-button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X /> : <Menu />}
            </button>
            
            <div className="search-container">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Buscar..."
                className="search-input"
              />
            </div>
          </div>

          <div className="header-right">
            <div className="theme-selector">
              <select 
                value={theme} 
                onChange={(e) => setTheme(e.target.value)}
                className="theme-select"
              >
                {themeOptions.map(option => (
                  <option key={option.id} value={option.id}>{option.label}</option>
                ))}
              </select>
            </div>

            <button className="notification-button">
              <Bell />
              <span className="notification-dot"></span>
            </button>

            <div className="profile-section">
              <div className="profile-info">
                <span className="restaurant-name">{restaurant?.name}</span>
                <button onClick={logout} className="logout-button">Sair</button>
              </div>
              <User className="profile-icon" />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="page-container">
          <CurrentPageComponent />
        </main>
      </div>

      {/* Floating Elements */}
      <div className="floating-elements">
        <div className="float-circle float-1"></div>
        <div className="float-circle float-2"></div>
        <div className="float-circle float-3"></div>
      </div>
    </div>
  );
};

// Main App with Providers
function App() {
  const [theme, setTheme] = useState('dark');
  const [user, setUser] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Check for existing authentication
    const savedToken = localStorage.getItem('token');
    const savedRestaurant = localStorage.getItem('restaurant');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedRestaurant && savedUser) {
      setToken(savedToken);
      setRestaurant(JSON.parse(savedRestaurant));
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (authData) => {
    setToken(authData.access_token);
    setRestaurant(authData.restaurant);
    setUser(authData.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('restaurant');
    localStorage.removeItem('user');
    setToken(null);
    setRestaurant(null);
    setUser(null);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <AuthContext.Provider value={{ 
        user, 
        restaurant, 
        token, 
        login: handleLogin, 
        logout: handleLogout 
      }}>
        <BrowserRouter>
          <Routes>
            {/* Admin Panel */}
            <Route path="/" element={
              <div className="App">
                {token ? <MenuManager /> : <Login onLogin={handleLogin} />}
              </div>
            } />
            
            {/* Digital Menu - Public */}
            <Route path="/cardapio/:subdomain" element={<DigitalMenu />} />
            <Route path="/cardapio" element={<DigitalMenu />} />
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}

export default App;
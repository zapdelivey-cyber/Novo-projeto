import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  ArrowLeft, 
  Search, 
  Share2, 
  Home, 
  FileText, 
  Tag, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Truck, 
  Store,
  Trash2
} from 'lucide-react';

// Mock data and constants
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

const mockProducts = [
  {
    id: 1,
    name: 'X-Burguer',
    description: 'Pão, queijo, presunto e hambúrguer caseiro',
    price: 15.00,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c52ed?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=400&q=80'
  },
  {
    id: 2,
    name: 'X-Salada',
    description: 'Pão, queijo, presunto, hambúrguer caseiro, milho, alface e tomate',
    price: 18.00,
    image: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=400&q=80'
  },
  {
    id: 3,
    name: 'X-Egg Salada',
    description: 'Pão, queijo, presunto, hambúrguer caseiro, ovo, milho, alface e tomate',
    price: 19.00,
    image: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=400&q=80'
  },
  {
    id: 4,
    name: 'X-Bacon',
    description: 'Pão, queijo, presunto, hambúrguer caseiro, bacon, batata palha, alface e tomate',
    price: 20.00,
    image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433a?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=400&q=80'
  },
  {
    id: 5,
    name: 'X-Egg Bacon',
    description: 'Pão, queijo, presunto, hambúrguer caseiro, ovo, bacon, batata palha, alface e tomate',
    price: 21.00,
    image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=400&q=80'
  }
];

const mockExtras = [
  { id: 1, name: 'Adicione Batata Palha', price: 2.00 },
  { id: 2, name: 'Adicione Cheddar', price: 3.00 },
  { id: 3, name: 'Adicione Hambúrguer 100g', price: 6.00 },
  { id: 4, name: 'Adicione Maionese', price: 1.00 },
  { id: 5, name: 'Adicione Milho', price: 1.50 }
];

const mockSuggestions = [
  { id: 6, name: 'Coca cola Lata', price: 6.00, image: 'https://images.unsplash.com/photo-1592161617331-6a3ce16d0ec0?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=300&q=80' },
  { id: 7, name: 'Guaraná 1L', price: 8.00, image: 'https://images.unsplash.com/photo-1582793988951-9aed5509eb97?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=300&q=80' },
  { id: 8, name: 'Carteira Dunhill', price: 20.00, image: 'https://images.unsplash.com/photo-1511373067273-f40de2b23bb8?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=300&q=80' },
  { id: 9, name: 'Coca-cola 1lts', price: 10.00, image: 'https://images.unsplash.com/photo-1592161617331-6a3ce16d0ec0?crop=entropy&cs=tinysrgb&fit=crop&fm=jpg&h=300&w=300&q=80' }
];

// Customer Data Form Component - Using uncontrolled inputs to prevent re-render issues
const CustomerDataForm = React.memo(() => {
  const nameRef = useRef();
  const whatsAppRef = useRef();

  // Load saved customer data on component mount
  useEffect(() => {
    const savedData = localStorage.getItem('customerData');
    if (savedData) {
      const { name, whatsApp } = JSON.parse(savedData);
      if (nameRef.current && name) {
        nameRef.current.value = name;
      }
      if (whatsAppRef.current && whatsApp) {
        whatsAppRef.current.value = whatsApp;
      }
    }
  }, []);

  const saveCustomerData = () => {
    const name = nameRef.current?.value?.trim() || '';
    const whatsApp = whatsAppRef.current?.value?.trim() || '';
    
    if (name || whatsApp) {
      localStorage.setItem('customerData', JSON.stringify({ name, whatsApp }));
    }
  };

  const formatWhatsAppOnBlur = (e) => {
    const value = e.target.value;
    const digits = value.replace(/\D/g, '');
    
    let formatted = '';
    if (digits.length <= 2) {
      formatted = `(${digits}`;
    } else if (digits.length <= 7) {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    } else {
      formatted = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
    }
    
    e.target.value = formatted;
    saveCustomerData(); // Save data when field loses focus
  };

  const handleNameBlur = () => {
    saveCustomerData(); // Save data when name field loses focus
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-6">Seus Dados</h2>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">Nome completo</label>
          <input 
            ref={nameRef}
            type="text"
            placeholder="Digite seu nome completo"
            className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            required
            autoComplete="name"
            onBlur={handleNameBlur}
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700">WhatsApp</label>
          <input 
            ref={whatsAppRef}
            type="tel"
            placeholder="(00) 00000-0000"
            className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            maxLength="15"
            required
            autoComplete="tel"
            onBlur={formatWhatsAppOnBlur}
          />
        </div>
        
        <div className="text-sm text-gray-500 bg-blue-50 p-3 rounded-lg">
          <p>💡 Seus dados serão salvos para facilitar próximos pedidos</p>
        </div>
      </div>
    </div>
  );
});

// Expose refs for parent component
CustomerDataForm.displayName = 'CustomerDataForm';

const neighborhoods = ['Jaraguá', 'Centro', 'Vila Nova', 'São João', 'Santa Cruz'];

// Digital Menu Component
function DigitalMenu() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [productExtras, setProductExtras] = useState({});
  const [showAddedModal, setShowAddedModal] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [deliveryType, setDeliveryType] = useState('delivery');
  const [address, setAddress] = useState({
    neighborhood: 'Jaraguá',
    street: 'Rua Alcides Apóstolo',
    number: '145',
    complement: ''
  });
  const [paymentMethod, setPaymentMethod] = useState('money');
  const [searchTerm, setSearchTerm] = useState('');
  const [observations, setObservations] = useState('');
  const [changeAmount, setChangeAmount] = useState('');
  const [needsChange, setNeedsChange] = useState(false);
  
  // Refs for customer data form
  const customerFormRef = useRef();

  // PIX key for the restaurant
  const PIX_KEY = '38991504854'; // WhatsApp number as PIX key

  // Get cart total count
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Get cart total price
  const cartTotal = cart.reduce((sum, item) => {
    const extrasTotal = item.extras?.reduce((extraSum, extra) => 
      extraSum + (extra.price * extra.quantity), 0) || 0;
    return sum + ((item.price + extrasTotal) * item.quantity);
  }, 0);

  // Add product to cart
  const addToCart = (product, extras = {}, quantity = 1) => {
    const extrasArray = Object.entries(extras)
      .filter(([_, qty]) => qty > 0)
      .map(([extraId, qty]) => {
        const extra = mockExtras.find(e => e.id === parseInt(extraId));
        return { ...extra, quantity: qty };
      });

    const cartItem = {
      id: Date.now(),
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      extras: extrasArray,
      image: product.image
    };

    setCart(prev => [...prev, cartItem]);
    setShowAddedModal(true);
  };

  // Update cart item quantity
  const updateCartItem = (itemId, newQuantity) => {
    if (newQuantity === 0) {
      setCart(prev => prev.filter(item => item.id !== itemId));
    } else {
      setCart(prev => prev.map(item => 
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  // Copy PIX key to clipboard
  const copyPixKey = async () => {
    try {
      await navigator.clipboard.writeText(PIX_KEY);
      alert('Chave PIX copiada para a área de transferência!');
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = PIX_KEY;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      alert('Chave PIX copiada para a área de transferência!');
    }
  };

  // Get customer data from form
  const getCustomerData = () => {
    const form = customerFormRef.current;
    if (!form) return { name: '', whatsApp: '' };
    
    const nameInput = form.querySelector('input[type="text"]');
    const whatsAppInput = form.querySelector('input[type="tel"]');
    
    return {
      name: nameInput?.value?.trim() || '',
      whatsApp: whatsAppInput?.value?.trim() || ''
    };
  };

  // Clear cart
  const clearCart = () => {
    setCart([]);
  };

  // Send to WhatsApp and save order
  const sendToWhatsApp = async () => {
    const phone = '+5538991504854';
    const customerData = getCustomerData();
    
    // Prepare order data for backend
    const orderData = {
      customer_name: customerData.name,
      customer_whatsapp: customerData.whatsApp,
      items: cart.map(item => ({
        id: item.id,
        product_id: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        extras: item.extras || [],
        image: item.image
      })),
      subtotal: cartTotal,
      delivery_fee: deliveryType === 'delivery' ? 3.00 : 0,
      total: cartTotal + (deliveryType === 'delivery' ? 3.00 : 0),
      delivery_type: deliveryType,
      delivery_address: deliveryType === 'delivery' ? address : null,
      payment_method: paymentMethod,
      payment_details: {
        needs_change: needsChange,
        change_amount: changeAmount,
        pix_key: paymentMethod === 'pix' ? PIX_KEY : null
      },
      observations: observations
    };

    // Save order to backend
    try {
      const response = await fetch(`${BACKEND_URL}/api/public/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('Order saved successfully:', result);
      }
    } catch (error) {
      console.error('Error saving order:', error);
    }

    // Prepare WhatsApp message
    let message = '🍔 PEDIDO YURE LANCHES\n\n';
    
    // Customer info
    message += `👤 DADOS DO CLIENTE:\n`;
    message += `Nome: ${customerData.name}\n`;
    message += `WhatsApp: ${customerData.whatsApp}\n\n`;
    
    message += `📝 ITENS DO PEDIDO:\n`;
    
    cart.forEach(item => {
      message += `• ${item.quantity}x ${item.name} - R$ ${(item.price * item.quantity).toFixed(2)}\n`;
      if (item.extras && item.extras.length > 0) {
        item.extras.forEach(extra => {
          message += `  - ${extra.quantity}x ${extra.name}\n`;
        });
      }
    });

    const deliveryFee = deliveryType === 'delivery' ? 3.00 : 0;
    const total = cartTotal + deliveryFee;

    message += `\n💰 Subtotal: R$ ${cartTotal.toFixed(2)}\n`;
    if (deliveryType === 'delivery') {
      message += `🚚 Taxa de entrega: R$ ${deliveryFee.toFixed(2)}\n`;
    }
    message += `💳 TOTAL: R$ ${total.toFixed(2)}\n\n`;

    if (deliveryType === 'delivery') {
      message += `🚚 Entrega: Delivery\n📍 Endereço: ${address.street}, ${address.number} - ${address.neighborhood}\n\n`;
    } else {
      message += `🏪 Retirada: No local\n\n`;
    }

    // Payment information
    let paymentText = '';
    if (paymentMethod === 'money') {
      paymentText = 'Dinheiro na entrega';
      if (needsChange && changeAmount) {
        paymentText += ` (Troco para R$ ${changeAmount})`;
      } else if (needsChange) {
        paymentText += ' (Cliente precisa de troco)';
      } else {
        paymentText += ' (Não precisa de troco)';
      }
    } else if (paymentMethod === 'card') {
      paymentText = 'Cartão';
    } else if (paymentMethod === 'pix') {
      paymentText = `PIX (Chave: ${PIX_KEY})`;
    }
    
    message += `💳 Pagamento: ${paymentText}\n`;

    if (observations) {
      message += `\n📋 Observações: ${observations}\n`;
    }

    message += '\n---\nPedido realizado pelo cardápio digital';

    const whatsappUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // Screen Components
  const HomeScreen = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-500 text-white p-4 sticky top-0 z-10">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-medium">Yure Lanches</h1>
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5" />
            <Share2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Subheader */}
      <div className="bg-white p-4 flex items-center justify-between text-sm border-b">
        <span className="text-gray-600">Aberto até 3h • Pedido mín. R$ 15,00</span>
        <span className="text-blue-500">Perfil da loja</span>
      </div>

      {/* Products Section */}
      <div className="p-4">
        <h2 className="text-2xl font-bold mb-4">Lanches</h2>
        <div className="space-y-3">
          {mockProducts.map(product => (
            <div 
              key={product.id}
              onClick={() => {
                setSelectedProduct(product);
                setCurrentScreen('product');
              }}
              className="bg-white rounded-lg p-4 shadow-sm flex items-center gap-4 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
            >
              <img 
                src={product.image} 
                alt={product.name}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{product.name}</h3>
                <p className="text-gray-600 text-sm mt-1">{product.description}</p>
                <p className="text-lg font-bold mt-2">R$ {product.price.toFixed(2)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ProductScreen = () => {
    const [quantity, setQuantity] = useState(1);
    const [extras, setExtras] = useState({});

    const updateExtra = (extraId, qty) => {
      setExtras(prev => ({ ...prev, [extraId]: Math.max(0, qty) }));
    };

    const getTotalPrice = () => {
      const extrasTotal = Object.entries(extras).reduce((sum, [extraId, qty]) => {
        const extra = mockExtras.find(e => e.id === parseInt(extraId));
        return sum + (extra ? extra.price * qty : 0);
      }, 0);
      return (selectedProduct.price + extrasTotal) * quantity;
    };

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header Image */}
        <div className="relative h-64">
          <img 
            src={selectedProduct.image} 
            alt={selectedProduct.name}
            className="w-full h-full object-cover"
          />
          <button 
            onClick={() => setCurrentScreen('home')}
            className="absolute top-4 left-4 bg-white rounded-full p-2 shadow-md"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md">
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        {/* Product Info */}
        <div className="p-4 bg-white">
          <h1 className="text-2xl font-bold">{selectedProduct.name}</h1>
          <p className="text-xl font-bold text-green-600 mt-1">R$ {selectedProduct.price.toFixed(2)}</p>
          <p className="text-gray-600 mt-2">{selectedProduct.description}</p>
        </div>

        {/* Search Bar */}
        <div className="p-4 bg-white border-t">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input 
              type="text"
              placeholder="Pesquise pelo nome"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Extras Section */}
        <div className="p-4 bg-white mt-2">
          <h3 className="font-bold text-lg mb-4">Deseja Adicionar?</h3>
          <p className="text-gray-500 text-sm mb-4">Escolha até 20 itens</p>
          
          <div className="space-y-4">
            {mockExtras.map(extra => (
              <div key={extra.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                  <div>
                    <p className="font-medium">{extra.name}</p>
                    <p className="text-sm text-gray-600">R$ {extra.price.toFixed(2)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => updateExtra(extra.id, (extras[extra.id] || 0) - 1)}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center">{extras[extra.id] || 0}</span>
                  <button 
                    onClick={() => updateExtra(extra.id, (extras[extra.id] || 0) + 1)}
                    className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fixed Bottom Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
          <button 
            onClick={() => addToCart(selectedProduct, extras, quantity)}
            className="w-full bg-blue-500 text-white py-4 rounded-lg font-bold text-lg animate-slow-pulse hover:animate-none hover:scale-105 transition-all duration-300"
          >
            Avançar • R$ {getTotalPrice().toFixed(2)}
          </button>
        </div>
      </div>
    );
  };

  const CartScreen = () => (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white p-4 flex items-center justify-between border-b sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <button onClick={() => setCurrentScreen('home')}>
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-medium">Carrinho</h1>
        </div>
        <button onClick={clearCart} className="text-red-500 font-medium">
          Limpar
        </button>
      </div>

      {/* Cart Items */}
      <div className="p-4 space-y-4">
        {cart.map(item => (
          <div key={item.id} className="bg-white rounded-lg p-4 shadow-sm">
            <div className="flex items-center gap-4">
              <img 
                src={item.image} 
                alt={item.name}
                className="w-16 h-16 object-cover rounded-lg"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{item.quantity}x {item.name}</h3>
                  <button onClick={() => updateCartItem(item.id, 0)}>
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
                <p className="text-lg font-bold text-green-600 mt-1">
                  R$ {((item.price + (item.extras?.reduce((sum, extra) => sum + extra.price * extra.quantity, 0) || 0)) * item.quantity).toFixed(2)}
                </p>
                
                {item.extras && item.extras.length > 0 && (
                  <div className="mt-2 text-sm text-gray-600">
                    <p>Deseja Adicionar?</p>
                    {item.extras.map(extra => (
                      <p key={extra.id}>{extra.quantity}x {extra.name}</p>
                    ))}
                  </div>
                )}
                
                <div className="flex items-center gap-3 mt-3">
                  <button 
                    onClick={() => updateCartItem(item.id, item.quantity - 1)}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button 
                    onClick={() => updateCartItem(item.id, item.quantity + 1)}
                    className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add More Products Button */}
      <div className="p-4">
        <button 
          onClick={() => setCurrentScreen('home')}
          className="w-full py-3 border-2 border-blue-500 text-blue-500 rounded-lg font-medium transition-all duration-300 hover:bg-blue-50"
        >
          Adicionar mais produtos
        </button>
      </div>

      {/* Fixed Bottom Button */}
      {cart.length > 0 && (
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-white border-t">
          <button 
            onClick={() => {
              setCurrentScreen('checkout');
              setCheckoutStep(1);
            }}
            className="w-full bg-blue-500 text-white py-4 rounded-lg font-bold text-lg animate-slow-pulse hover:animate-none hover:scale-105 transition-all duration-300"
          >
            Avançar • R$ {cartTotal.toFixed(2)}
          </button>
        </div>
      )}
    </div>
  );

  const CheckoutScreen = () => {
    const deliveryFee = deliveryType === 'delivery' ? 3.00 : 0;
    const total = cartTotal + deliveryFee;

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-blue-500 text-white p-4 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <button onClick={() => setCurrentScreen('cart')}>
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-medium">Finalizar Pedido</h1>
          </div>
          <span className="font-bold">Total: R$ {total.toFixed(2)}</span>
        </div>

        {/* Progress Indicator */}
        <div className="bg-white p-4 border-b">
          <div className="flex items-center justify-center gap-4">
            {[1, 2, 3, 4].map(step => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  step <= checkoutStep ? 'bg-blue-500 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {step}
                </div>
                {step < 4 && <div className={`w-8 h-0.5 ${step < checkoutStep ? 'bg-blue-500' : 'bg-gray-300'}`} />}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-4">
          {checkoutStep === 1 && (
            <div ref={customerFormRef}>
              <CustomerDataForm />
            </div>
          )}

          {checkoutStep === 2 && (
            <div>
              <h2 className="text-xl font-bold mb-6">Tipo de Entrega</h2>
              <div className="space-y-4">
                <div 
                  onClick={() => setDeliveryType('delivery')}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    deliveryType === 'delivery' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Truck className="w-6 h-6 text-blue-500" />
                    <div>
                      <p className="font-medium">Delivery</p>
                      <p className="text-gray-600 text-sm">Entrega no seu endereço</p>
                    </div>
                  </div>
                </div>
                
                <div 
                  onClick={() => setDeliveryType('pickup')}
                  className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                    deliveryType === 'pickup' ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Store className="w-6 h-6 text-blue-500" />
                    <div>
                      <p className="font-medium">Retirada no Local</p>
                      <p className="text-gray-600 text-sm">Retirar no restaurante</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkoutStep === 3 && deliveryType === 'delivery' && (
            <div>
              <h2 className="text-xl font-bold mb-6">Endereço de Entrega</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Bairro</label>
                  <select 
                    value={address.neighborhood}
                    onChange={(e) => setAddress(prev => ({ ...prev, neighborhood: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {neighborhoods.map(neighborhood => (
                      <option key={neighborhood} value={neighborhood}>{neighborhood}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Rua</label>
                  <input 
                    type="text"
                    value={address.street}
                    onChange={(e) => setAddress(prev => ({ ...prev, street: e.target.value }))}
                    className="w-full p-3 border-2 border-blue-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Número</label>
                    <input 
                      type="text"
                      value={address.number}
                      onChange={(e) => setAddress(prev => ({ ...prev, number: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Complemento</label>
                    <input 
                      type="text"
                      value={address.complement}
                      onChange={(e) => setAddress(prev => ({ ...prev, complement: e.target.value }))}
                      className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {checkoutStep === 4 && (
            <div>
              <h2 className="text-xl font-bold mb-6">Pagamento</h2>
              
              {/* Payment Methods */}
              <div className="space-y-4 mb-6">
                {[
                  { id: 'money', name: 'Dinheiro', selected: paymentMethod === 'money' },
                  { id: 'card', name: 'Cartão', selected: paymentMethod === 'card' },
                  { id: 'pix', name: 'PIX', selected: paymentMethod === 'pix' }
                ].map(method => (
                  <div 
                    key={method.id}
                    onClick={() => {
                      setPaymentMethod(method.id);
                      if (method.id !== 'money') {
                        setNeedsChange(false);
                        setChangeAmount('');
                      }
                    }}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      method.selected ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                    }`}
                  >
                    <p className="font-medium">{method.name}</p>
                  </div>
                ))}
              </div>

              {/* Money Payment Options */}
              {paymentMethod === 'money' && (
                <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
                  <h3 className="font-bold mb-3">Opções para Dinheiro</h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        id="no-change"
                        name="change"
                        checked={!needsChange}
                        onChange={() => {
                          setNeedsChange(false);
                          setChangeAmount('');
                        }}
                        className="text-blue-500"
                      />
                      <label htmlFor="no-change" className="font-medium">Não preciso de troco</label>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        id="needs-change"
                        name="change"
                        checked={needsChange}
                        onChange={() => setNeedsChange(true)}
                        className="text-blue-500"
                      />
                      <label htmlFor="needs-change" className="font-medium">Preciso de troco</label>
                    </div>
                    
                    {needsChange && (
                      <div className="ml-6">
                        <label className="block text-sm font-medium mb-2">Troco para qual valor?</label>
                        <input
                          type="number"
                          placeholder="Ex: 50.00"
                          value={changeAmount}
                          onChange={(e) => setChangeAmount(e.target.value)}
                          className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          step="0.01"
                          min="0"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PIX Information */}
              {paymentMethod === 'pix' && (
                <div className="bg-white rounded-lg p-4 shadow-sm mb-6">
                  <h3 className="font-bold mb-3">Informações PIX</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Chave PIX</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={PIX_KEY}
                          readOnly
                          className="flex-1 p-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-900"
                        />
                        <button
                          onClick={copyPixKey}
                          className="px-4 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                        >
                          Copiar
                        </button>
                      </div>
                    </div>
                    <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
                      <p>📱 Copie a chave PIX e faça o pagamento pelo seu app bancário</p>
                      <p>💳 Valor: R$ {(cartTotal + (deliveryType === 'delivery' ? 3.00 : 0)).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Order Summary */}
              <div className="bg-white rounded-lg p-4 shadow-sm">
                <h3 className="font-bold mb-3">Resumo do Pedido</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>R$ {cartTotal.toFixed(2)}</span>
                  </div>
                  {deliveryType === 'delivery' && (
                    <div className="flex justify-between">
                      <span>Taxa de entrega</span>
                      <span>R$ {(3.00).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t pt-2 flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>R$ {(cartTotal + (deliveryType === 'delivery' ? 3.00 : 0)).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Observations */}
              <div className="mt-4">
                <label className="block text-sm font-medium mb-2">Observações (opcional)</label>
                <textarea 
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="Ex.: Tirar cebola, ovo, etc."
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-20 resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Fixed Bottom Button */}
        <div className="fixed bottom-20 left-0 right-0 p-4 bg-white border-t">
          <button 
            onClick={() => {
              if (checkoutStep < 4) {
                // Validation for step 1 (customer data)
                if (checkoutStep === 1) {
                  const customerData = getCustomerData();
                  if (!customerData.name.trim() || !customerData.whatsApp.trim()) {
                    alert('Por favor, preencha todos os campos obrigatórios.');
                    return;
                  }
                  // Check if WhatsApp has minimum required digits
                  const digits = customerData.whatsApp.replace(/\D/g, '');
                  if (digits.length < 10) {
                    alert('Por favor, insira um número de WhatsApp válido.');
                    return;
                  }
                }
                
                if (checkoutStep === 2 && deliveryType === 'pickup') {
                  setCheckoutStep(4); // Skip address step for pickup
                } else {
                  setCheckoutStep(checkoutStep + 1);
                }
              } else {
                sendToWhatsApp();
              }
            }}
            className="w-full bg-blue-500 text-white py-4 rounded-lg font-bold text-lg animate-slow-pulse hover:animate-none hover:scale-105 transition-all duration-300"
          >
            {checkoutStep < 4 ? 'Continuar' : 'Finalizar Pedido'}
          </button>
        </div>
      </div>
    );
  };

  const BottomNavigation = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t flex items-center justify-around py-2 z-20">
      <button 
        onClick={() => setCurrentScreen('home')}
        className={`flex flex-col items-center gap-1 p-2 ${currentScreen === 'home' ? 'text-blue-500' : 'text-gray-600'}`}
      >
        <Home className="w-5 h-5" />
        <span className="text-xs">Início</span>
      </button>
      
      <button className="flex flex-col items-center gap-1 p-2 text-gray-600">
        <FileText className="w-5 h-5" />
        <span className="text-xs">Pedidos</span>
      </button>
      
      <button className="flex flex-col items-center gap-1 p-2 text-gray-600 relative">
        <Tag className="w-5 h-5" />
        <span className="text-xs">Promos</span>
        <div className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
          1
        </div>
      </button>
      
      <button 
        onClick={() => setCurrentScreen('cart')}
        className={`flex flex-col items-center gap-1 p-2 relative ${currentScreen === 'cart' ? 'text-blue-500' : 'text-gray-600'}`}
      >
        <ShoppingCart className="w-5 h-5" />
        <span className="text-xs">Carrinho</span>
        {cartCount > 0 && (
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
            {cartCount}
          </div>
        )}
      </button>
    </div>
  );

  // Added to Cart Modal
  const AddedToCartModal = () => (
    showAddedModal && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg p-6 max-w-sm w-full">
          <div className="text-center">
            <div className="mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <ShoppingCart className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-lg font-bold">{selectedProduct?.name} adicionado ao carrinho!</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span>Quantidade</span>
                <div className="flex items-center gap-2">
                  <button className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center text-sm">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-8 text-center">1</span>
                  <button className="w-6 h-6 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-gray-600 mb-1">Observações</label>
                <input 
                  type="text"
                  placeholder="Ex.: Tirar cebola, ovo, etc."
                  className="w-full p-2 border border-gray-300 rounded text-sm"
                />
              </div>
            </div>
            
            <div className="flex gap-2 mt-6">
              <button 
                onClick={() => setShowAddedModal(false)}
                className="flex-1 py-2 border border-blue-500 text-blue-500 rounded font-medium text-sm"
              >
                Continuar comprando
              </button>
              <button 
                onClick={() => {
                  setShowAddedModal(false);
                  setCurrentScreen('cart');
                }}
                className="flex-1 py-2 bg-blue-500 text-white rounded font-medium text-sm"
              >
                Avançar para o carrinho
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  );

  return (
    <div className="digital-menu-container">
      <style jsx>{`
        @keyframes slow-pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .7; }
        }
        .animate-slow-pulse {
          animation: slow-pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .digital-menu-container {
          max-width: 375px;
          margin: 0 auto;
          min-height: 100vh;
          background: #f9fafb;
        }
      `}</style>
      
      {/* Screen Rendering */}
      {currentScreen === 'home' && <HomeScreen />}
      {currentScreen === 'product' && selectedProduct && <ProductScreen />}
      {currentScreen === 'cart' && <CartScreen />}
      {currentScreen === 'checkout' && <CheckoutScreen />}
      
      {/* Bottom Navigation */}
      {currentScreen !== 'product' && currentScreen !== 'checkout' && <BottomNavigation />}
      
      {/* Added to Cart Modal */}
      <AddedToCartModal />
    </div>
  );
}

export default DigitalMenu;
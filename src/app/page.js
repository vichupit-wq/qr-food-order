'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function HomeContent() {
  const searchParams = useSearchParams();
  const shop = searchParams.get('shop');

  const [items, setItems] = useState([]);
  const [cart, setCart] = useState({});
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [lastOrderToken, setLastOrderToken] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [lastOrderDetails, setLastOrderDetails] = useState(null);
  const [orderType, setOrderType] = useState('dine-in'); // 'dine-in' or 'parcel'

  useEffect(() => {
    if (!shop) { setLoading(false); return; }
    fetch(`/api/menu?shop=${shop}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [shop]);

  const addToCart = (item) => {
    if (item.is_sold_out) return;
    setCart(prev => ({
      ...prev,
      [item.id]: { ...item, qty: (prev[item.id]?.qty || 0) + 1 }
    }));
  };

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const newCart = { ...prev };
      if (newCart[itemId].qty > 1) newCart[itemId].qty -= 1;
      else delete newCart[itemId];
      return newCart;
    });
  };

  const cartItemsCount = Object.values(cart).reduce((acc, curr) => acc + curr.qty, 0);
  const cartTotal = Object.values(cart).reduce((acc, curr) => acc + (curr.price * curr.qty), 0);

  const placeOrder = async () => {
    if (!customerName.trim()) {
      alert('Please enter your name to place the order.');
      return;
    }
    const orderItems = Object.values(cart).map(i => ({
      id: i.id, name: i.name, price: i.price, qty: i.qty
    }));
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          items: orderItems, 
          totalPrice: cartTotal, 
          customerName: customerName.trim(), 
          customerPhone: customerPhone.trim(),
          shop,
          orderType 
        })
      });
      const data = await res.json();
      if (data.success) {
        setLastOrderToken(data.token);
        setLastOrderDetails({
          items: orderItems,
          total: cartTotal,
          type: orderType
        });
        
        // Prepare WhatsApp message
        const text = `*Order Confirmation - ${shop}*\n\n*Token:* #${data.token}\n*Type:* ${orderType === 'dine-in' ? '🍽️ Dine-in' : '🛍️ Parcel'}\n*Name:* ${customerName}\n*Total:* ₹${cartTotal}\n\n*Items:*\n${orderItems.map(i => `- ${i.name} x${i.qty}`).join('\n')}\n\n_Thank you for ordering!_`;
        const phone = customerPhone.replace(/\D/g, '');
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
        
        // Open WhatsApp in new tab automatically
        window.open(url, '_blank');
        
        setCart({});
        setIsCartOpen(false);
        setOrderSuccess(true);
      } else {
        alert('Failed to place order. Please try again.');
      }
    } catch (err) {
      alert('Failed to place order. Please try again.');
    }
  };

  // No shop parameter
  if (!shop) {
    return (
      <div className="animate-fade-in flex flex-col justify-center items-center" style={{minHeight: '80vh', padding: '1rem', textAlign: 'center'}}>
        <div className="card" style={{maxWidth: '380px', width: '100%', padding: '2.5rem 2rem'}}>
          <div style={{fontSize: '4rem', marginBottom: '1rem'}}>📱</div>
          <h1 className="header-title" style={{fontSize: '1.8rem', display: 'inline-block', marginBottom: '0.75rem'}}>Tap2Eat</h1>
          <p className="text-muted" style={{lineHeight: '1.6'}}>
            Please scan a vendor&apos;s QR code to view their menu and place an order.
          </p>
        </div>
      </div>
    );
  }

  // Order success screen
  if (orderSuccess) {
    return (
      <div className="animate-fade-in flex flex-col justify-center items-center" style={{minHeight: '80vh', padding: '1rem', textAlign: 'center'}}>
        <div className="card" style={{maxWidth: '380px', width: '100%', padding: '3rem 2rem'}}>
          <div style={{
            width: '80px', height: '80px', borderRadius: '50%', background: 'var(--success)',
            color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2.5rem', margin: '0 auto 1.5rem auto'
          }}>✓</div>
          <h1 className="text-xl font-bold mb-2">Order Placed! Token: #{lastOrderToken}</h1>
          <p className="text-muted mb-6">
            Thank you, <strong>{customerName}</strong>! Your order is being prepared. The staff will call your name when it&apos;s ready.
          </p>
          
          <button 
            className="btn btn-primary" 
            style={{width: '100%', padding: '0.9rem', background: '#25D366', borderColor: '#25D366', marginBottom: '0.75rem'}} 
            onClick={() => {
              const text = `*Order Confirmation - ${shop}*\n\n*Token:* #${lastOrderToken}\n*Type:* ${lastOrderDetails?.type === 'dine-in' ? '🍽️ Dine-in' : '🛍️ Parcel'}\n*Name:* ${customerName}\n*Total:* ₹${lastOrderDetails?.total}\n\n*Items:*\n${lastOrderDetails?.items.map(i => `- ${i.name} x${i.qty}`).join('\n')}\n\n_Thank you for ordering!_`;
              // If phone provided, use it, else just open wa.me
              const phone = customerPhone.replace(/\D/g, '');
              const url = phone ? `https://wa.me/${phone}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
              window.open(url, '_blank');
            }}
          >
            Share on WhatsApp
          </button>

          <button className="btn btn-secondary" style={{width: '100%', padding: '0.9rem'}} onClick={() => { setOrderSuccess(false); setCustomerName(''); setCustomerPhone(''); }}>
            Order More Food
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <div className="text-center mt-4">Loading menu...</div>;

  return (
    <div className="animate-fade-in">
      <header className="header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div className="text-sm text-muted">Welcome to</div>
          <h1 className="header-title">{shop}</h1>
        </div>
      </header>

      {/* Menu Grid */}
      <div className="menu-grid">
        {items.length === 0 ? (
          <div className="text-center text-muted" style={{gridColumn: '1/-1', padding: '3rem 1rem'}}>
            No menu items available yet. Check back soon!
          </div>
        ) : items.map(item => (
          <div key={item.id} className="card" onClick={() => addToCart(item)}>
            <div style={{ position: 'relative' }}>
              {item.image_url && <img src={item.image_url} alt={item.name} className="menu-item-img" />}
              {item.is_sold_out === 1 && (
                <div className="sold-out-overlay">
                  <div className="sold-out-badge">SOLD OUT</div>
                </div>
              )}
            </div>
            <h3 className="font-medium text-lg">{item.name}</h3>
            <p className="text-sm text-muted mb-2 line-clamp-2" style={{flexGrow: 1}}>{item.description}</p>
            <div className="flex justify-between items-center mt-auto">
              <span className="price-tag">₹{item.price}</span>
              {cart[item.id] ? (
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button className="btn-icon" style={{width: 28, height: 28}} onClick={() => removeFromCart(item.id)}>-</button>
                  <span className="font-bold">{cart[item.id].qty}</span>
                  <button className="btn-icon" style={{width: 28, height: 28}} onClick={() => addToCart(item)}>+</button>
                </div>
              ) : (
                <button className={`btn ${item.is_sold_out ? 'btn-secondary text-muted' : 'btn-primary'}`} style={{padding: '0.25rem 0.75rem'}} disabled={item.is_sold_out}>
                  Add
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Floating Cart Button */}
      {cartItemsCount > 0 && !isCartOpen && (
        <div className="cart-float btn-primary animate-slide-up" onClick={() => setIsCartOpen(true)}>
          <div className="flex flex-col">
            <span className="font-bold">{cartItemsCount} {cartItemsCount === 1 ? 'Item' : 'Items'}</span>
            <span className="text-sm text-white" style={{opacity: 0.9}}>View your cart</span>
          </div>
          <span className="font-bold text-xl">₹{cartTotal}</span>
        </div>
      )}

      {/* Cart Modal */}
      {isCartOpen && (
        <div className="modal-backdrop animate-fade-in" onClick={(e) => { if (e.target.className.includes('modal-backdrop')) setIsCartOpen(false) }}>
          <div className="modal-content animate-slide-up">
            <div className="modal-close" onClick={() => setIsCartOpen(false)}></div>
            <h2 className="text-xl font-bold mb-4">Your Order</h2>

            <div className="flex flex-col gap-4 mb-4">
              {Object.values(cart).map(item => (
                <div key={item.id} className="flex justify-between items-center pb-2" style={{borderBottom: '1px solid #eee'}}>
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-muted">₹{item.price} x {item.qty}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="btn-icon" style={{width: 28, height: 28}} onClick={() => removeFromCart(item.id)}>-</button>
                    <span className="font-bold">{item.qty}</span>
                    <button className="btn-icon" style={{width: 28, height: 28}} onClick={() => addToCart(item)}>+</button>
                  </div>
                </div>
              ))}

              <div className="flex justify-between items-center pt-2 font-bold text-lg mt-2">
                <span>Total Amount</span>
                <span className="text-primary">₹{cartTotal}</span>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium mb-2" style={{color: 'var(--text-main)'}}>
                  Order Type <span className="text-danger" style={{color: 'var(--danger)'}}>*</span>
                </label>
                <div className="flex gap-2 mb-4">
                  <button 
                    className={`btn flex-1 ${orderType === 'dine-in' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{padding: '0.6rem'}}
                    onClick={() => setOrderType('dine-in')}
                  >
                    🍽️ Dine-in
                  </button>
                  <button 
                    className={`btn flex-1 ${orderType === 'parcel' ? 'btn-primary' : 'btn-secondary'}`}
                    style={{padding: '0.6rem'}}
                    onClick={() => setOrderType('parcel')}
                  >
                    🛍️ Parcel
                  </button>
                </div>

                <label htmlFor="customerName" className="block text-sm font-medium mb-1" style={{color: 'var(--text-main)'}}>
                  Your Name <span className="text-danger" style={{color: 'var(--danger)'}}>*</span>
                </label>
                <input
                  type="text"
                  id="customerName"
                  style={{ padding: '0.75rem', borderRadius: '8px', border: '2px solid #e5e7eb', width: '100%', fontSize: '1rem', marginBottom: '1rem' }}
                  placeholder="Enter your name so we can call you"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />

                <label htmlFor="customerPhone" className="block text-sm font-medium mb-1" style={{color: 'var(--text-main)'}}>
                  WhatsApp Number <span className="text-danger" style={{color: 'var(--danger)'}}>*</span>
                </label>
                <input
                  type="tel"
                  id="customerPhone"
                  style={{ padding: '0.75rem', borderRadius: '8px', border: '2px solid #e5e7eb', width: '100%', fontSize: '1rem' }}
                  placeholder="e.g. 919876543210"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>

              <button
                className="btn btn-primary w-full mt-4"
                style={{width: '100%', padding: '1rem'}}
                onClick={placeOrder}
                disabled={!customerName.trim() || !customerPhone.trim()}
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="text-center mt-4">Loading...</div>}>
      <HomeContent />
    </Suspense>
  );
}

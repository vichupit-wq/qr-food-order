'use client';

import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('orders'); // 'orders', 'menu', 'qrcode', or 'analytics'
  const [origin, setOrigin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [loginCreds, setLoginCreds] = useState({ username: '', password: '' });
  const [currentUser, setCurrentUser] = useState('');
  
  // Orders State
  const [orders, setOrders] = useState([]);
  
  // Analytics State
  const [analytics, setAnalytics] = useState([]);
  
  // Menu State
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', price: '', description: '', image_url: '' });
  const [uploadingImage, setUploadingImage] = useState(false);

  // Fetch Orders
  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/admin/orders');
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Menu
  const fetchMenu = async () => {
    try {
      const res = await fetch('/api/admin/menu');
      const data = await res.json();
      if (Array.isArray(data)) setItems(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Analytics
  const fetchAnalytics = async () => {
    try {
      const res = await fetch('/api/admin/analytics');
      const data = await res.json();
      if (Array.isArray(data)) setAnalytics(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    setOrigin(window.location.origin);
    // Check if a valid session cookie already exists (so user stays logged in on refresh)
    fetch('/api/auth/me').then(res => res.json()).then(data => {
      if (data.authenticated) {
        setCurrentUser(data.user.username);
        setIsAuthenticated(true);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    fetchOrders();
    fetchMenu();
    fetchAnalytics();

    // Poll for new orders every 5 seconds
    const interval = setInterval(() => {
      if (activeTab === 'orders') fetchOrders();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [activeTab, isAuthenticated]);

  const updateOrderStatus = async (id, newStatus) => {
    try {
      await fetch(`/api/admin/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      fetchOrders();
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  const addMenuItem = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/admin/menu', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newItem,
          price: Number(newItem.price)
        })
      });
      setNewItem({ name: '', price: '', description: '', image_url: '' });
      fetchMenu();
      alert('Item added successfully!');
    } catch (err) {
      alert('Failed to add item');
    }
  };

  const toggleSoldOut = async (item) => {
    try {
      await fetch(`/api/admin/menu/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_sold_out: item.is_sold_out ? 0 : 1 })
      });
      fetchMenu();
    } catch (err) {
      alert('Failed to update item');
    }
  };

  const deleteItem = async (id) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await fetch(`/api/admin/menu/${id}`, { method: 'DELETE' });
      fetchMenu();
    } catch (err) {
      alert('Failed to delete item');
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginCreds)
      });
      const data = await res.json();
      
      if (res.ok) {
        if (isLoginMode) {
          setCurrentUser(loginCreds.username);
          setIsAuthenticated(true);
        } else {
          alert('Registration successful! Please login.');
          setIsLoginMode(true);
          setLoginCreds({ username: '', password: '' });
        }
      } else {
        alert(data.error || 'Authentication failed');
      }
    } catch (error) {
      alert('An error occurred. Please try again.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setIsAuthenticated(false);
    setCurrentUser('');
    setLoginCreds({ username: '', password: '' });
  };

  if (!isAuthenticated) {
    return (
      <div className="animate-fade-in flex flex-col justify-center items-center" style={{minHeight: '80vh', padding: '1rem'}}>
        <div className="card w-full max-w-sm" style={{maxWidth: '400px', width: '100%', padding: '2.5rem 2rem'}}>
          <div className="text-center mb-6">
            <h1 className="header-title" style={{fontSize: '1.8rem', display: 'inline-block'}}>
              {isLoginMode ? 'Owner Login' : 'Register Owner'}
            </h1>
            <p className="text-muted text-sm mt-2">
              {isLoginMode ? 'Sign in to manage your restaurant' : 'Create a new admin account'}
            </p>
          </div>
          <form onSubmit={handleAuthSubmit}>
            <div className="form-group mb-4">
              <label className="form-label text-sm">Username</label>
              <input 
                required 
                className="form-input" 
                value={loginCreds.username} 
                onChange={e => setLoginCreds({...loginCreds, username: e.target.value})} 
                placeholder="Enter username" 
              />
            </div>
            <div className="form-group mb-6">
              <label className="form-label text-sm">Password</label>
              <input 
                required 
                type="password"
                className="form-input" 
                value={loginCreds.password} 
                onChange={e => setLoginCreds({...loginCreds, password: e.target.value})} 
                placeholder={isLoginMode ? "Enter password" : "Min 6 characters"} 
                minLength={isLoginMode ? undefined : 6}
              />
            </div>
            <button type="submit" className="btn btn-primary w-full" style={{width: '100%', padding: '0.8rem'}}>
              {isLoginMode ? 'Access Dashboard' : 'Register Account'}
            </button>
            <div className="text-center mt-4">
              <button 
                type="button" 
                className="text-primary text-sm font-medium" 
                style={{background: 'none', border: 'none', cursor: 'pointer', outline: 'none'}}
                onClick={() => {
                  setIsLoginMode(!isLoginMode);
                  setLoginCreds({ username: '', password: '' });
                }}
              >
                {isLoginMode ? 'Create a new account' : 'Already have an account? Login'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{paddingBottom: '2rem'}}>
      <header className="header mb-4" style={{borderRadius: 'var(--radius-md)', marginTop: '1rem'}}>
        <h1 className="header-title" style={{fontSize: '1.25rem'}}>{currentUser}&apos;s Dashboard</h1>
        <div className="flex gap-2">
          <button 
            className={`btn ${activeTab === 'orders' ? 'btn-primary' : 'btn-secondary'}`}
            style={{padding: '0.5rem 1rem'}}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
          <button 
            className={`btn ${activeTab === 'menu' ? 'btn-primary' : 'btn-secondary'}`}
            style={{padding: '0.5rem 1rem'}}
            onClick={() => setActiveTab('menu')}
          >
            Menu
          </button>
          <button 
            className={`btn ${activeTab === 'qrcode' ? 'btn-primary' : 'btn-secondary'}`}
            style={{padding: '0.5rem 1rem'}}
            onClick={() => setActiveTab('qrcode')}
          >
            QR Code
          </button>
          <button 
            className={`btn ${activeTab === 'analytics' ? 'btn-primary' : 'btn-secondary'}`}
            style={{padding: '0.5rem 1rem'}}
            onClick={() => setActiveTab('analytics')}
          >
            Analytics
          </button>
          <button 
            className="btn btn-secondary"
            style={{padding: '0.5rem 1rem', color: 'var(--danger)'}}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      {activeTab === 'orders' && (
        <div className="flex flex-col gap-4">
          <h2 className="text-xl font-bold mb-2">Live Orders</h2>
          {orders.length === 0 ? (
            <div className="card text-center text-muted" style={{padding: '3rem'}}>
              No active orders right now.
            </div>
          ) : (
            orders.map(order => {
              const itemsList = JSON.parse(order.items);
              return (
                <div key={order.id} className="card" style={{borderLeft: `4px solid ${order.status === 'pending' ? 'var(--secondary)' : 'var(--success)'}`}}>
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <div className="text-sm text-muted">Token Number</div>
                      <div className="text-2xl font-bold flex items-center gap-2">
                        #{order.token_number}
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${order.order_type === 'parcel' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`} style={{
                          backgroundColor: order.order_type === 'parcel' ? '#fff7ed' : '#eff6ff',
                          color: order.order_type === 'parcel' ? '#c2410c' : '#1d4ed8'
                        }}>
                          {order.order_type === 'parcel' ? '🛍️ Parcel' : '🍽️ Dine-in'}
                        </span>
                      </div>
                      {order.customer_name && (
                        <div className="text-sm mt-1">
                          <span className="text-muted">Customer: </span>
                          <span className="font-medium">{order.customer_name}</span>
                        </div>
                      )}
                      {order.customer_phone && (
                        <div className="text-sm mt-1">
                          <span className="text-muted">Phone: </span>
                          <a href={`tel:${order.customer_phone}`} className="font-medium text-primary hover:underline">{order.customer_phone}</a>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted">Total Amount</div>
                      <div className="font-bold text-lg text-primary">₹{order.total_price}</div>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded p-3 mb-4" style={{background: '#f8f9fa', borderRadius: '8px', padding: '1rem'}}>
                    {itemsList.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm mb-1">
                        <span>{item.qty}x {item.name}</span>
                        <span>₹{item.price * item.qty}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 mt-auto">
                    <button className="btn btn-success flex-1" onClick={() => updateOrderStatus(order.id, 'completed')}>
                      Mark as Completed
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'menu' && (
        <div>
          <div className="card mb-6">
            <h2 className="text-xl font-bold mb-4">Add New Item</h2>
            <form onSubmit={addMenuItem}>
              <div className="form-group">
                <label className="form-label">Item Name</label>
                <input required className="form-input" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} placeholder="e.g. Samosa" />
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input required type="number" className="form-input" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} placeholder="e.g. 20" />
              </div>

              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <input className="form-input" value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} placeholder="Short description" />
              </div>
              <div className="form-group">
                <label className="form-label">Food Image (optional)</label>
                {/* File upload */}
                <div style={{border: '2px dashed #ddd', borderRadius: '12px', padding: '1.25rem', textAlign: 'center', marginBottom: '0.5rem', background: '#fafafa', cursor: 'pointer', position: 'relative'}}>
                  <input
                    type="file"
                    accept="image/*"
                    style={{position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer', width: '100%', height: '100%'}}
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (!file) return;
                      setUploadingImage(true);
                      const fd = new FormData();
                      fd.append('file', file);
                      try {
                        const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (data.url) setNewItem(prev => ({...prev, image_url: data.url}));
                        else alert(data.error || 'Upload failed');
                      } catch { alert('Upload failed'); }
                      setUploadingImage(false);
                    }}
                  />
                  {uploadingImage ? (
                    <span className="text-muted text-sm">Uploading...</span>
                  ) : newItem.image_url && newItem.image_url.startsWith('/uploads/') ? (
                    <div>
                      <img src={newItem.image_url} alt="preview" style={{width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', margin: '0 auto 0.5rem'}} />
                      <div className="text-sm text-success" style={{color: 'var(--success)'}}>✓ Image uploaded — click to change</div>
                    </div>
                  ) : (
                    <div>
                      <div style={{fontSize: '2rem'}}>📷</div>
                      <div className="text-sm text-muted mt-1">Click to upload an image</div>
                    </div>
                  )}
                </div>
                {/* OR paste URL */}
                <div className="text-muted text-sm text-center mb-1">— or paste an image URL —</div>
                <input
                  className="form-input"
                  value={newItem.image_url && !newItem.image_url.startsWith('/uploads/') ? newItem.image_url : ''}
                  onChange={e => setNewItem({...newItem, image_url: e.target.value})}
                  placeholder="https://..."
                />
                {newItem.image_url && !newItem.image_url.startsWith('/uploads/') && (
                  <img src={newItem.image_url} alt="preview" style={{width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', marginTop: '0.5rem'}} onError={e => e.target.style.display='none'} />
                )}
              </div>
              <button type="submit" className="btn btn-primary w-full" style={{width: '100%'}} disabled={uploadingImage}>Add Menu Item</button>
            </form>
          </div>

          <h2 className="text-xl font-bold mb-4">Manage Menu</h2>
          <div className="flex flex-col gap-3">
            {items.map(item => (
              <div key={item.id} className="card flex-row items-center justify-between" style={{flexDirection: 'row', padding: '1rem'}}>
                <div style={{flex: 1}}>
                  <div className="font-bold">{item.name}</div>
                  <div className="text-primary font-bold mt-1">₹{item.price}</div>
                </div>
                <div className="flex gap-2 items-center">
                  <button 
                    className={`btn ${item.is_sold_out ? 'btn-danger' : 'btn-success'}`}
                    style={{padding: '0.4rem 0.8rem', fontSize: '0.85rem'}}
                    onClick={() => toggleSoldOut(item)}
                  >
                    {item.is_sold_out ? 'Mark Available' : 'Mark Sold Out'}
                  </button>
                  <button 
                    className="btn btn-secondary text-danger"
                    style={{padding: '0.4rem 0.8rem', fontSize: '0.85rem'}}
                    onClick={() => deleteItem(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'qrcode' && (
        <div className="card text-center flex flex-col items-center justify-center" style={{padding: '3rem'}}>
          <h2 className="text-2xl font-bold mb-4">Store QR Code</h2>
          <p className="text-muted mb-6">Print this QR code and place it on your tables or at the counter. Customers can scan it to view the menu and order directly.</p>
          
          <div className="bg-white p-4 rounded-xl shadow-sm mb-6 inline-block" style={{border: '1px solid #eee'}}>
            {origin ? (
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`${origin}/?shop=${currentUser}`)}`} 
                alt="Order QR Code" 
                style={{width: '250px', height: '250px'}}
              />
            ) : (
              <div style={{width: '250px', height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center'}} className="text-muted bg-gray-50">
                Loading...
              </div>
            )}
          </div>
          
          <div className="text-sm font-medium p-3 rounded-lg text-primary break-all max-w-full" style={{background: '#f0f4ff'}}>
            {origin}/?shop={currentUser}
          </div>
          
          <button 
            className="btn btn-primary mt-6"
            style={{padding: '0.75rem 2rem'}}
            onClick={async () => {
              const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=1000x1000&data=${encodeURIComponent(`${origin}/?shop=${currentUser}`)}`;
              try {
                const response = await fetch(qrUrl);
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${currentUser}-shop-qr.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                window.URL.revokeObjectURL(url);
              } catch (err) {
                window.open(qrUrl, '_blank');
              }
            }}
          >
            Download QR Code
          </button>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="flex flex-col gap-6">
          <h2 className="text-xl font-bold">Sales Analytics</h2>
          
          <div className="grid grid-cols-2 gap-4" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem'}}>
            <div className="card text-center" style={{padding: '2rem'}}>
              <div className="text-muted mb-2 text-sm uppercase font-bold tracking-wider">Today's Orders</div>
              <div className="text-4xl font-bold text-primary">
                {analytics[0]?.order_date === new Date().toLocaleDateString('en-CA') ? analytics[0].total_orders : 0}
              </div>
            </div>
            <div className="card text-center" style={{padding: '2rem'}}>
              <div className="text-muted mb-2 text-sm uppercase font-bold tracking-wider">Today's Revenue</div>
              <div className="text-4xl font-bold text-success" style={{color: 'var(--success)'}}>
                ₹{analytics[0]?.order_date === new Date().toLocaleDateString('en-CA') ? analytics[0].total_revenue : 0}
              </div>
            </div>
          </div>

          <h3 className="text-lg font-bold mt-4">Date-wise History</h3>
          <div className="card" style={{padding: 0, overflow: 'hidden'}}>
            <table style={{width: '100%', textAlign: 'left', borderCollapse: 'collapse'}}>
              <thead style={{background: '#f8f9fa', borderBottom: '1px solid #eee'}}>
                <tr>
                  <th style={{padding: '1rem'}}>Date</th>
                  <th style={{padding: '1rem'}}>Total Orders</th>
                  <th style={{padding: '1rem'}}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {analytics.map((row, idx) => (
                  <tr key={idx} style={{borderBottom: '1px solid #eee'}}>
                    <td style={{padding: '1rem', fontWeight: '500'}}>{row.order_date}</td>
                    <td style={{padding: '1rem'}}>{row.total_orders}</td>
                    <td style={{padding: '1rem', color: 'var(--success)', fontWeight: 'bold'}}>₹{row.total_revenue}</td>
                  </tr>
                ))}
                {analytics.length === 0 && (
                  <tr>
                    <td colSpan="3" style={{padding: '2rem', textAlign: 'center', color: '#888'}}>No sales data available yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

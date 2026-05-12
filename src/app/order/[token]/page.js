'use client';

import { useParams, useRouter } from 'next/navigation';

export default function OrderStatus() {
  const params = useParams();
  const router = useRouter();
  const token = params.token;

  return (
    <div className="container flex-col items-center justify-center animate-fade-in" style={{minHeight: '80vh', textAlign: 'center'}}>
      <div className="card" style={{padding: '3rem 2rem', marginTop: '2rem'}}>
        <div style={{
          width: '80px', height: '80px', borderRadius: '50%', background: 'var(--success)', 
          color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '2rem', margin: '0 auto 1.5rem auto'
        }}>
          ✓
        </div>
        
        <h1 className="text-xl font-bold mb-2">Order Placed Successfully!</h1>
        <p className="text-muted mb-6">Please show this token number at the counter to collect your food.</p>
        
        <div style={{
          background: 'var(--bg-color)', padding: '2rem', borderRadius: 'var(--radius-md)',
          border: '2px dashed #ddd', marginBottom: '2rem'
        }}>
          <div className="text-sm text-muted mb-1 uppercase tracking-wider">Your Token Number</div>
          <div style={{fontSize: '3.5rem', fontWeight: '800', color: 'var(--primary)', letterSpacing: '4px'}}>
            {token}
          </div>
        </div>

        <button className="btn btn-primary" onClick={() => router.push('/')}>
          Order More Food
        </button>
      </div>
    </div>
  );
}

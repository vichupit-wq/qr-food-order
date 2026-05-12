import { NextResponse } from 'next/server';
import { prisma, connectToDatabase } from '@/lib/db';

function generateToken() {
  return Math.floor(1000 + Math.random() * 9000).toString(); // 4-digit token
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { items, totalPrice, customerName, customerPhone, shop, orderType } = body;

    if (!items || !items.length || typeof totalPrice !== 'number' || !shop) {
      return NextResponse.json({ error: 'Invalid order data' }, { status: 400 });
    }

    await connectToDatabase();
    
    const user = await prisma.user.findUnique({
      where: { username: shop }
    });

    if (!user) {
       return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
    }

    const tokenNumber = generateToken();
    
    // Ensure unique token for current pending/ready orders for this specific shop
    let isUnique = false;
    let finalToken = tokenNumber;
    while (!isUnique) {
      const existing = await prisma.order.findFirst({ 
        where: {
          token_number: finalToken, 
          status: { not: "completed" }, 
          user_id: user.id 
        }
      });
      if (existing) {
        finalToken = generateToken();
      } else {
        isUnique = true;
      }
    }

    const newOrder = await prisma.order.create({
      data: {
        token_number: finalToken,
        items: JSON.stringify(items),
        total_price: totalPrice,
        customer_name: customerName || null,
        customer_phone: customerPhone || null,
        order_type: orderType || 'dine-in',
        user_id: user.id
      }
    });

    return NextResponse.json({ 
      success: true, 
      orderId: newOrder.id.toString(), 
      token: finalToken 
    });
  } catch (error) {
    console.error('Error placing order:', error);
    return NextResponse.json({ error: 'Failed to place order' }, { status: 500 });
  }
}

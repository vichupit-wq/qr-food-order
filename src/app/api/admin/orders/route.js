import { NextResponse } from 'next/server';
import { prisma, connectToDatabase } from '@/lib/db';
import { getAuthSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectToDatabase();
    // Fetch only pending or ready orders for the active dashboard for this specific shop
    const orders = await prisma.order.findMany({ 
      where: {
        user_id: Number(session.userId), 
        status: { not: 'completed' } 
      },
      orderBy: { createdAt: 'desc' }
    });
    
    const mappedOrders = orders.map(order => ({
      ...order,
      id: order.id.toString(),
      created_at: order.createdAt // map createdAt back to created_at for frontend
    }));

    return NextResponse.json(mappedOrders);
  } catch (error) {
    console.error('Error fetching admin orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

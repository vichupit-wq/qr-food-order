import { NextResponse } from 'next/server';
import { prisma, connectToDatabase } from '@/lib/db';
import { getAuthSession } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!['pending', 'ready', 'completed'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    await connectToDatabase();
    const result = await prisma.order.updateMany({
      where: { 
        id: Number(id), 
        user_id: Number(session.userId) 
      },
      data: { status },
    });
    
    if (result.count === 0) {
       return NextResponse.json({ error: 'Order not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}

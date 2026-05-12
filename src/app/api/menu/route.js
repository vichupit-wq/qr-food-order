import { NextResponse } from 'next/server';
import { prisma, connectToDatabase } from '@/lib/db';

export async function GET(request) {
  try {
    const url = new URL(request.url);
    const shop = url.searchParams.get('shop');

    if (!shop) {
      return NextResponse.json({ error: 'Shop parameter is required' }, { status: 400 });
    }

    await connectToDatabase();
    const user = await prisma.user.findUnique({
      where: { username: shop }
    });
    
    if (!user) {
      return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
    }

    const items = await prisma.item.findMany({ 
      where: { user_id: user.id }, 
      orderBy: [{ category: 'asc' }, { name: 'asc' }] 
    });
    
    // Map id to string for frontend compatibility
    const mappedItems = items.map(item => ({
      ...item,
      id: item.id.toString()
    }));

    return NextResponse.json(mappedItems);
  } catch (error) {
    console.error('Error fetching menu:', error);
    return NextResponse.json({ error: 'Failed to fetch menu' }, { status: 500 });
  }
}

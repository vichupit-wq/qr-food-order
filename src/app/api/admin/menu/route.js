import { NextResponse } from 'next/server';
import { prisma, connectToDatabase } from '@/lib/db';
import { getAuthSession } from '@/lib/auth';

export async function GET(request) {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectToDatabase();
    const items = await prisma.item.findMany({ 
      where: { user_id: Number(session.userId) }, 
      orderBy: [{ category: 'asc' }, { name: 'asc' }] 
    });
    
    const mappedItems = items.map(item => ({
      ...item,
      id: item.id.toString()
    }));

    return NextResponse.json(mappedItems);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch menu' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { name, price, description, image_url, category } = body;

    if (!name || typeof price !== 'number') {
      return NextResponse.json({ error: 'Invalid item data' }, { status: 400 });
    }

    await connectToDatabase();
    const newItem = await prisma.item.create({
      data: {
        name,
        price,
        description,
        image_url,
        category: category || '',
        user_id: Number(session.userId)
      }
    });

    return NextResponse.json({ success: true, id: newItem.id.toString() });
  } catch (error) {
    console.error('Error adding menu item:', error);
    return NextResponse.json({ error: 'Failed to add item' }, { status: 500 });
  }
}

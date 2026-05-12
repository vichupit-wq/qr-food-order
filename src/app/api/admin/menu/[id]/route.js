import { NextResponse } from 'next/server';
import { prisma, connectToDatabase } from '@/lib/db';
import { getAuthSession } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const body = await request.json();
    const { name, price, description, image_url, category, is_sold_out } = body;

    await connectToDatabase();
    
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (price !== undefined) updateData.price = price;
    if (description !== undefined) updateData.description = description;
    if (image_url !== undefined) updateData.image_url = image_url;
    if (category !== undefined) updateData.category = category;
    if (is_sold_out !== undefined) updateData.is_sold_out = !!is_sold_out;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
    }

    const result = await prisma.item.updateMany({
      where: { 
        id: Number(id), 
        user_id: Number(session.userId) 
      },
      data: updateData,
    });
    
    if (result.count === 0) {
      return NextResponse.json({ error: 'Item not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating menu item:', error);
    return NextResponse.json({ error: 'Failed to update item' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    await connectToDatabase();
    
    const result = await prisma.item.deleteMany({
      where: { 
        id: Number(id), 
        user_id: Number(session.userId) 
      }
    });

    if (result.count === 0) {
      return NextResponse.json({ error: 'Item not found or unauthorized' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting menu item:', error);
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}

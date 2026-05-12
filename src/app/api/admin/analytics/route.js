import { NextResponse } from 'next/server';
import { prisma, connectToDatabase } from '@/lib/db';
import { getAuthSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getAuthSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    await connectToDatabase();
    
    // Group by date using raw SQL for PostgreSQL
    const analytics = await prisma.$queryRaw`
      SELECT 
        TO_CHAR("createdAt", 'YYYY-MM-DD') as order_date,
        COUNT(*)::int as total_orders,
        SUM(total_price)::float as total_revenue
      FROM "Order"
      WHERE user_id = ${Number(session.userId)}
      GROUP BY order_date
      ORDER BY order_date DESC
    `;

    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}

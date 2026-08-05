import { NextResponse } from 'next/server';
import { getDb } from '../../lib/mongodb';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  try {
    const db = await getDb();
    if (!db) return NextResponse.json({ success: false, orders: [] }, { status: 200 });
    const query = userId ? { userId } : {};
    const orders = await db.collection('orders').find(query).toArray();
    return NextResponse.json({ success: true, orders });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const order = await req.json();
    const db = await getDb();
    if (!db) return NextResponse.json({ success: false, message: 'Saved locally' }, { status: 200 });
    await db.collection('orders').insertOne(order);
    return NextResponse.json({ success: true, order });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

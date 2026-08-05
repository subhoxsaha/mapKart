import { NextResponse } from 'next/server';
import { getDb } from '../../lib/mongodb';
import { INITIAL_SHOPS } from '../../data';

export async function GET() {
  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ success: false, shops: INITIAL_SHOPS, message: 'MongoDB not connected, serving seeded shops' }, { status: 200 });
    }
    let shops = await db.collection('shops').find({}).toArray();
    if (shops.length === 0) {
      await db.collection('shops').insertMany(INITIAL_SHOPS as any);
      shops = INITIAL_SHOPS as any;
    }
    return NextResponse.json({ success: true, shops });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const shop = await req.json();
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ success: false, message: 'MongoDB not connected, client saving locally' }, { status: 200 });
    }
    await db.collection('shops').updateOne({ id: shop.id }, { $set: shop }, { upsert: true });
    return NextResponse.json({ success: true, shop });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ success: false, error: 'Missing shop id' }, { status: 400 });

  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ success: false, message: 'MongoDB not connected' }, { status: 200 });
    }
    await db.collection('shops').deleteOne({ id });
    return NextResponse.json({ success: true, id });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

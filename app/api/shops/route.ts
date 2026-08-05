import { NextResponse } from 'next/server';
import { getDb } from '../../lib/mongodb';

export async function GET() {
  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ success: false, shops: [], message: 'MongoDB not connected, fallback active' }, { status: 200 });
    }
    const shops = await db.collection('shops').find({}).toArray();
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

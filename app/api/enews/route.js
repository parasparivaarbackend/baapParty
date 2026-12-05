import { NextResponse } from 'next/server';
import { requireAdmin, CONTENT_ROLES } from '@/lib/adminSession';
import { getENewsList, createENews } from '@/lib/db/enews';

export async function GET() {
  try {
    return NextResponse.json(await getENewsList());
  } catch (err) {
    console.error('enews GET', err);
    return NextResponse.json([]);
  }
}

export async function POST(req) {
  const auth = await requireAdmin(req, CONTENT_ROLES);
  if (auth.error) return auth.error;
  const body = await req.json().catch(() => null);
  if (!body?.title?.trim()) return NextResponse.json({ error: 'Title is required' }, { status: 400 });
  if (!body.image && !(body.clippings || []).length) {
    return NextResponse.json({ error: 'Add at least one photo' }, { status: 400 });
  }
  return NextResponse.json(await createENews(body), { status: 201 });
}

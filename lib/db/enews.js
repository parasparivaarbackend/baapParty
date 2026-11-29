import { connectDB, serialize } from './mongoose';
import ENews from '@/models/ENews';

const clean = (data = {}) => {
  const out = {
    title: String(data.title || '').trim(),
    image: String(data.image || '').trim(),
    clippings: Array.isArray(data.clippings) ? data.clippings.map((c) => String(c || '').trim()).filter(Boolean) : [],
    date: String(data.date || '').trim(),
    source: String(data.source || '').trim(),
  };
  // No separate cover given -> first clipping is the cover.
  if (!out.image && out.clippings[0]) out.image = out.clippings[0];
  return out;
};

export async function getENewsList() {
  await connectDB();
  const list = await ENews.find().sort({ createdAt: -1 }).lean();
  // newest first; date (when given) wins over upload time
  list.sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
  return serialize(list);
}

export async function getENews(id) {
  await connectDB();
  try {
    return serialize(await ENews.findById(id).lean());
  } catch {
    return null;
  }
}

export async function createENews(data) {
  await connectDB();
  const doc = await ENews.create(clean(data));
  return serialize(doc.toObject());
}

export async function updateENews(id, data) {
  await connectDB();
  try {
    const doc = await ENews.findByIdAndUpdate(id, clean(data), { new: true, runValidators: true }).lean();
    return serialize(doc);
  } catch {
    return null;
  }
}

export async function deleteENews(id) {
  await connectDB();
  try {
    return !!(await ENews.findByIdAndDelete(id));
  } catch {
    return false;
  }
}

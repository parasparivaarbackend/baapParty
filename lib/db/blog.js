import { connectDB, serialize } from './mongoose';
import BlogPost from '@/models/BlogPost';
import { sanitizeRichText } from "@/lib/sanitizeHtml";

const prepare = (data = {}) => {
  const out = { ...data };
  if (typeof out.content === "string") out.content = sanitizeRichText(out.content);
  if (typeof out.link === "string") {
    out.link = out.link.trim();
    if (out.link && !/^https?:\/\//i.test(out.link))      out.link = `https://${out.link}`;
  }
  if (typeof out.keywords === "string") out.keywords = out.keywords.trim();
  return out;
};


export async function getBlogPosts() {
  await connectDB();
  const list = await BlogPost.find().lean();
  const sorted = list.sort((a, b) => new Date(b.date) - new Date(a.date));
  return serialize(sorted);
}

export async function getBlogPost(id) {
  await connectDB();
  try {
    const doc = await BlogPost.findById(id).lean();
    return serialize(doc);
  } catch {
    return null;
  }
}

export async function createBlogPost(data) {
  await connectDB();
  const doc = await BlogPost.create(prepare(data));
  return serialize(doc.toObject());
}

export async function updateBlogPost(id, data) {
  await connectDB();
  try {
    const doc = await BlogPost.findByIdAndUpdate(id, prepare(data), { new: true, runValidators: true }).lean();
    return serialize(doc);
  } catch {
    return null;
  }
}

export async function deleteBlogPost(id) {
  await connectDB();
  try {
    const res = await BlogPost.findByIdAndDelete(id);
    return !!res;
  } catch {
    return false;
  }
}

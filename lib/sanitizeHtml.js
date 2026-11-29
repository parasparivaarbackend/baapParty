import sanitizeHtml from 'sanitize-html';

// Allow-list for blog content written in the admin rich-text editor.
// Anything outside this list (scripts, iframes, event handlers, odd styles) is stripped,
// so the saved HTML is safe to render with dangerouslySetInnerHTML.
const COLOR = [/^#[0-9a-f]{3,8}$/i, /^rgba?\([\d\s,.%]+\)$/i];
const ALIGN = [/^(left|right|center|justify)$/];

const OPTIONS = {
  allowedTags: [
    'h2', 'h3', 'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'strike',
    'ul', 'ol', 'li', 'blockquote', 'a', 'span', 'hr',
  ],
  allowedAttributes: {
    a: ['href', 'target', 'rel'],
    span: ['style'],
    p: ['style'],
    h2: ['style'],
    h3: ['style'],
    li: ['style'],
    blockquote: ['style'],
  },
  allowedStyles: {
    '*': {
      color: COLOR,
      'background-color': COLOR,
      'text-align': ALIGN,
    },
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  transformTags: {
    div: 'p',
    h1: 'h2',
    h4: 'h3',
    h5: 'h3',
    h6: 'h3',
    a: (tagName, attribs) => ({
      tagName,
      attribs: { ...attribs, target: '_blank', rel: 'noopener noreferrer' },
    }),
  },
};

export function sanitizeRichText(html) {
  if (!html || typeof html !== 'string') return '';
  return sanitizeHtml(html, OPTIONS).trim();
}

/** True when the string already contains our rich-text markup (old posts are plain text). */
export function looksLikeHtml(str) {
  return typeof str === 'string' && /<\/?(p|h2|h3|ul|ol|li|strong|b|em|i|u|br|blockquote|span|a)\b/i.test(str);
}

/** Plain text version (for emptiness checks and meta descriptions). */
export function stripHtml(html) {
  return sanitizeHtml(html || '', { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

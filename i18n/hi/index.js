// Merges every Hindi dictionary file. Key = exact English string passed to t().
import common from './common';
import home from './home';
import about from './about';
import manifesto from './manifesto';
import documents from './documents';
import forms from './forms';
import wings from './wings';
import dashboard from './dashboard';
import content from './content';
import chapters from './chapters';
import enews from "./enews";

const hi = {...common, ...home, ...about, ...manifesto, ...documents, ...forms, ...wings, ...dashboard, ...content, ...chapters, ...enews, };
export default hi;

/** "Career Advice", "CareerAdvice" and "career-advice" are the same topic. */
export const tagKey = (t: string) => t.trim().toLowerCase().replace(/[\s_-]+/g, "");

/** "JobApplicationTips" → "Job Application Tips", "productivity" → "Productivity". */
export const tagLabel = (t: string) => {
  const s = t.trim().replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2");
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const tagHref = (t: string) => `/blog?tag=${encodeURIComponent(tagKey(t))}`;

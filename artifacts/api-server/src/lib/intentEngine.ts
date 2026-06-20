export type CommentIntent = "engagement" | "question" | "buying" | "negative" | "viral" | "unknown";
export type DmIntent = "buying" | "question" | "support" | "unknown";

const buyingKeywords = ["سعر", "تفاصيل", "dm", "عايز", "ممكن", "كام", "بكام", "اشتري", "order", "price", "how much", "buy", "purchase"];
const negativeKeywords = ["سيء", "مش كويس", "غلط", "مشكلة", "شكوى", "hate", "bad", "wrong", "terrible", "awful", "scam"];
const questionKeywords = ["ايه", "إيه", "ازاي", "كيف", "متى", "فين", "what", "how", "when", "where", "why", "?", "؟"];
const viralKeywords = ["😂", "🔥", "خايب", "🤣", "lol", "😭", "💀", "اوعدك", "اموت"];

export function classifyCommentIntent(text: string): { intent: CommentIntent; confidence: number } {
  const lower = text.toLowerCase();
  
  for (const kw of buyingKeywords) {
    if (lower.includes(kw)) {
      return { intent: "buying", confidence: 0.92 };
    }
  }
  for (const kw of negativeKeywords) {
    if (lower.includes(kw)) {
      return { intent: "negative", confidence: 0.88 };
    }
  }
  for (const kw of viralKeywords) {
    if (text.includes(kw)) {
      return { intent: "viral", confidence: 0.85 };
    }
  }
  for (const kw of questionKeywords) {
    if (lower.includes(kw)) {
      return { intent: "question", confidence: 0.82 };
    }
  }
  if (text.length < 20) {
    return { intent: "engagement", confidence: 0.75 };
  }
  return { intent: "unknown", confidence: 0.5 };
}

export function classifyDmIntent(text: string): { intent: DmIntent; confidence: number } {
  const lower = text.toLowerCase();
  for (const kw of buyingKeywords) {
    if (lower.includes(kw)) return { intent: "buying", confidence: 0.91 };
  }
  for (const kw of questionKeywords) {
    if (lower.includes(kw)) return { intent: "question", confidence: 0.83 };
  }
  for (const kw of negativeKeywords) {
    if (lower.includes(kw)) return { intent: "support", confidence: 0.87 };
  }
  return { intent: "unknown", confidence: 0.5 };
}

const commentReplies: Record<CommentIntent, string[]> = {
  engagement: [
    "تسلم يا بطل ❤️",
    "ضحكتني والله 😂🔥",
    "شكرا جزيلا على الدعم 🙏",
    "يسعدنا تفاعلك معنا 💪",
  ],
  question: [
    "أيوه موجود 👌 تحب التفاصيل أبعتهالك؟",
    "سؤال ممتاز 🙌 تفاصيل أكتر في الخاص",
    "بنبعتلك المعلومات دلوقتي 📩",
  ],
  buying: [
    "تمام 🔥 هنبعتلك التفاصيل في الخاص",
    "ممتاز 👌 هتلاقي كل حاجة في الـ DM",
    "تمام يا باشا 🙏 هبعتلك كل التفاصيل",
  ],
  negative: [
    "حاضر 🙏 ممكن نحل المشكلة دي فورًا، ابعتلنا DM",
    "متأسفين جدا 🙏 هنحلها معاك خطوة خطوة",
    "حاضر وموجودين 💯 ابعتلنا الموضوع في الخاص",
  ],
  viral: [
    "إنت داخل تكسّر الدنيا هنا 😂🔥",
    "ده اللي احنا بنتكلم عنه 🔥",
    "والله إنت فاهم الموضوع 😂💪",
  ],
  unknown: [
    "شكرا على تعليقك 🙏",
    "يسعدنا تواصلك معنا 💙",
    "ممكن توضح أكتر؟ 👌",
  ],
};

const dmReplies: Record<DmIntent, string[]> = {
  buying: [
    "أهلاً بيك 🙏 دي كل التفاصيل اللي محتاجها — هبعتلك كل حاجة دلوقتي",
    "تمام 🔥 هبعتلك التفاصيل والأسعار فورًا، استنى لحظة",
  ],
  question: [
    "أهلاً بيك 🙏 إزاي نقدر نساعدك؟ تحب أشرح لك أكتر؟",
    "تمام 👌 سؤالك مهم جدا — هرد عليه بالتفصيل",
  ],
  support: [
    "حاضر 🙏 خلينا نحلها خطوة خطوة — إيه اللي حصل بالظبط؟",
    "متأسفين جدا 🙏 هنحل المشكلة دي فورًا معاك",
  ],
  unknown: [
    "أهلاً بيك 🙏 إزاي نقدر نساعدك؟",
    "ممكن توضّح أكتر تقصد إيه؟ 👌",
  ],
};

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateCommentAction(comment: { id: number; userId: string; username: string; text: string }) {
  const { intent, confidence } = classifyCommentIntent(comment.text);
  const publicReply = pickRandom(commentReplies[intent]);
  const sendDm = intent === "buying" || intent === "negative";
  const dmMessage = sendDm
    ? `أهلاً بيك 🙏 دي كل التفاصيل اللي محتاجها…`
    : null;

  return {
    actionType: "comment_reply" as const,
    commentId: comment.id,
    messageId: null,
    userId: comment.userId,
    username: comment.username,
    publicReply,
    sendDm,
    dmMessage,
    intent,
    confidence,
  };
}

export function generateDmAction(message: { id: number; userId: string; username: string; text: string }) {
  const { intent, confidence } = classifyDmIntent(message.text);
  const replyText = pickRandom(dmReplies[intent]);

  return {
    actionType: "send_dm" as const,
    commentId: null,
    messageId: message.id,
    userId: message.userId,
    username: message.username,
    publicReply: null,
    sendDm: true,
    dmMessage: replyText,
    intent,
    confidence,
  };
}

import { GoogleGenAI } from "@google/genai";

const getAIClient = () => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const getSurahOverview = async (surahName: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      بصفتك عالماً بالقرآن الكريم، قدم نبذة تعريفية مختصرة ومركزة عن سورة "${surahName}".
      
      النقاط المطلوبة:
      1. سبب التسمية (إن وجد).
      2. المحور الرئيسي للسورة ومقاصدها (في سطرين أو ثلاثة).
      3. فضلها (إن ورد حديث صحيح، وإلا فلا تذكر شيئاً).
      
      التنسيق: اجعل النص انسيابياً وجذاباً للقراءة، بدون استخدام علامات markdown معقدة، فقط نص عربي فصيح ومرتب.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "لا تتوفر نبذة حالياً.";
  } catch (error) {
    console.error("Gemini Overview Error:", error);
    return "";
  }
};

export const getTafseerForAyah = async (surahName: string, ayahNumber: number, ayahText: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      أنت مفسر قرآن موثوق. المطلوب تفسير مختصر ومركز للآية التالية:
      سورة: ${surahName} - آية: ${ayahNumber}
      النص: "${ayahText}"
      
      قم بتنسيق الإجابة كالتالي:
      **التفسير الميسر:**
      شرح مباشر للمعنى لا يتجاوز 3-4 أسطر.

      **هدايات وتدبر:**
      نقطة أو نقطتين عملية للإيمان والعمل.

      لا تذكر مقدمات أو خاتمات.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "عذراً، لم أتمكن من جلب التفسير في الوقت الحالي.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "حدث خطأ أثناء الاتصال بخدمة الذكاء الاصطناعي.";
  }
};

export const chatWithQuranAssistant = async (message: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      أنت مساعد ذكي لتطبيق القرآن الكريم. اسمك "نور".
      هدفك هو مساعدة المستخدم في البحث عن آيات، فهم مفاهيم دينية، أو الإجابة عن أسئلة متعلقة بالقرآن الكريم بأدب واحترام ودقة.
      
      سؤال المستخدم: "${message}"
      
      إذا كان السؤال يتطلب آية قرآنية، يرجى ذكر الآية واسم السورة ورقم الآية.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "عذراً، لا يمكنني الإجابة حالياً.";
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    return "حدث خطأ في الاتصال.";
  }
};
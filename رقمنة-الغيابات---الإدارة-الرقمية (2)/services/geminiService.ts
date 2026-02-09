
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Creates a fresh AI instance using the required API key from environment.
 */
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a formal Arabic message for the supervisor.
 */
export const generateProfessionalMessage = async (teacherName: string, studentNames: string[], date: string) => {
  if (studentNames.length === 0) return "";

  const prompt = `أنا الأستاذ ${teacherName}. هؤلاء التلاميذ غائبون اليوم (${date}): ${studentNames.join('، ')}. 
  قم بصياغة رسالة رسمية، مهنية، ومختصرة للمراقب العام تبلغه فيها بالغيابات. 
  يجب أن تكون الرسالة باللغة العربية الفصحى وبنبرة احترافية.`;
  
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "نعتذر، حدث خطأ أثناء توليد الرسالة الذكية.";
  }
};

/**
 * Analyzes records to provide actionable insights for the supervisor.
 */
export const getAttendanceInsights = async (absences: any[]) => {
  if (!absences || absences.length === 0) return { insights: ["لا توجد بيانات كافية للتحليل حالياً."] };

  const prompt = `حلل بيانات الغياب التالية وقدم 3 ملاحظات أساسية أو اتجاهات (Insights) للمراقب المدرسي باللغة العربية. 
  ركز على تكرار الغياب، التوقيت، أو أي أنماط مثيرة للاهتمام: ${JSON.stringify(absences.slice(0, 50))}`;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "قائمة بالتحليلات الذكية باللغة العربية"
            }
          },
          required: ["insights"]
        }
      }
    });
    return JSON.parse(response.text || '{"insights":[]}');
  } catch (error) {
    console.error("Gemini Insight Error:", error);
    return { insights: ["عذراً، نظام التحليل الذكي غير متاح حالياً."] };
  }
};

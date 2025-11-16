
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("Gemini API key not found. Info feature will be disabled.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const getAtomInfo = async (atomName: string, vietnameseName: string): Promise<string> => {
  if (!API_KEY) {
    return Promise.resolve("Tính năng thông tin hiện không khả dụng. Vui lòng thử lại sau.");
  }
  
  try {
    const prompt = `Hãy giải thích về nguyên tử ${vietnameseName} (${atomName}) cho học sinh lớp 6 một cách thật vui nhộn, đơn giản và dễ hiểu bằng tiếng Việt. Hãy nhắc đến số lượng proton, neutron, và electron của nó và chúng nằm ở đâu. Giữ câu trả lời ngắn gọn trong khoảng 3-4 câu.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error fetching data from Gemini API:", error);
    return "Rất tiếc, đã có lỗi xảy ra khi tìm kiếm thông tin. Vui lòng thử lại sau.";
  }
};

import { GoogleGenerativeAI } from '@google/generative-ai';

const getGeminiModel = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your-gemini-api-key') {
    return null;
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
};

export async function generateReply(requirement: string, buyerName: string) {
  try {
    const model = getGeminiModel();
    if (!model) {
      return `Hi ${buyerName},\n\nThank you for your inquiry about "${requirement}". \n\nOur team is reviewing your requirements and will get back to you shortly with a detailed proposal.\n\nBest regards,\nGinger Industries`;
    }

    const prompt = `
      You are a sales representative for Ginger Industries.
      Write a professional, warm, and concise WhatsApp/Email reply to a potential buyer.
      Buyer Name: ${buyerName}
      Their Requirement: ${requirement}

      Keep it short, human-like, and end with a call to action asking for a good time to discuss further.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating reply with Gemini:", error);
    return `Hi ${buyerName},\n\nWe received your requirement: "${requirement}". We will contact you soon.`;
  }
}

export async function generateSocialPost(topic: string = "Ginger Industries Automation Solutions") {
  try {
    const model = getGeminiModel();
    if (!model) {
      return `Excited to share how Ginger Industries is automating lead capture today! 🚀 #automation #business #gingerindustries`;
    }

    const prompt = `
      Write an engaging, professional LinkedIn post about "${topic}".
      Include relevant emojis and hashtags.
      Keep it under 3 paragraphs. Focus on business growth, automation, or efficiency.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating social post with Gemini:", error);
    return `Looking to optimize your workflows? Let's connect! #automation #efficiency`;
  }
}

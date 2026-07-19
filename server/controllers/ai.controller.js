const Result = require('../models/Result');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const { GoogleGenAI } = require('@google/genai');

// POST /api/ai/analyze-report
exports.analyzeReport = async (req, res) => {
  try {
    const { resultId } = req.body;
    if (!resultId) {
      return res.status(400).json({ success: false, message: 'resultId is required' });
    }

    const result = await Result.findById(resultId).populate('bookingId');
    if (!result) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    let pdfText = '';
    
    if (result.pdfUrl && result.pdfUrl.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', result.pdfUrl);
      if (fs.existsSync(filePath)) {
        const dataBuffer = fs.readFileSync(filePath);
        const pdfData = await pdfParse(dataBuffer);
        pdfText = pdfData.text;
      } else {
        return res.status(404).json({ success: false, message: 'PDF file not found on disk' });
      }
    } else {
      return res.status(400).json({ success: false, message: 'Only local PDFs are supported in this demo for AI parsing.' });
    }

    if (!pdfText || pdfText.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Could not extract any text from the PDF' });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === '') {
      // Mock response if no key is provided
      return res.status(200).json({ 
        success: true, 
        data: "### ✨ AI Analysis (Mocked)\n\nSince no `GEMINI_API_KEY` was provided in the `.env` file, here is a mocked analysis of your report.\n\n**Extracted Text Snippet**:\n" + pdfText.substring(0, 100) + "...\n\n**Key Findings**:\n- **Fasting Blood Sugar**: 95 mg/dL (Normal: 70 - 100 mg/dL) ✅\n- **Cholesterol**: 210 mg/dL (Borderline High) ⚠️\n\n**Advice**:\nYour results are generally within normal limits, but cholesterol is slightly elevated. Please consult your referring doctor for a detailed diagnosis.\n\n*(To enable real AI analysis, please add GEMINI_API_KEY to your backend .env file)*"
      });
    }

    // Call Gemini API
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an expert medical assistant. I will provide you with the raw text extracted from a patient's laboratory blood test report. Your job is to analyze this text and explain the results to the patient in simple, easy-to-understand terms. Highlight any abnormal values and explain what they might mean, but explicitly state that this is not medical advice and they should consult their doctor. Format the output in Markdown with clear headings.\n\nHere is the report text:\n\n${pdfText}`
    });

    res.status(200).json({ success: true, data: response.text });
  } catch (error) {
    console.error('AI Analysis Error:', error);
    res.status(500).json({ success: false, message: 'Failed to analyze report with AI. ' + error.message });
  }
};

// POST /api/ai/symptoms
exports.analyzeSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body;
    if (!symptoms) {
      return res.status(400).json({ success: false, message: 'Symptoms are required' });
    }

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === '') {
      return res.status(200).json({
        success: true,
        data: {
          reply: "I am a mocked AI assistant. Based on your symptoms, I recommend resting and drinking plenty of fluids.",
          recommendedTests: ["Full Blood Count", "Dengue NS1 Antigen"]
        }
      });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const prompt = `You are an expert medical triage assistant. A patient reports the following symptoms: "${symptoms}".
    
Respond with a JSON object containing exactly two fields:
1. "reply": A friendly, empathetic response (2-3 sentences max) offering general advice and explicitly stating you are an AI and they should consult a doctor if severe.
2. "recommendedTests": An array of strings containing the exact names of common lab tests you recommend based on these symptoms. (e.g., ["Full Blood Count", "Dengue NS1", "Lipid Profile"]). Only list 1 to 3 highly relevant tests. If no test is relevant, return an empty array.

Return ONLY valid JSON. Do not include markdown formatting like \`\`\`json.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    let rawText = response.text.trim();
    // Strip markdown formatting if AI included it despite instructions
    if (rawText.startsWith('```json')) rawText = rawText.replace(/```json/g, '');
    if (rawText.startsWith('```')) rawText = rawText.replace(/```/g, '');
    rawText = rawText.trim();

    let parsedResponse;
    try {
      parsedResponse = JSON.parse(rawText);
    } catch (e) {
      console.error('Failed to parse Gemini JSON:', rawText);
      return res.status(500).json({ success: false, message: 'AI returned malformed JSON.' });
    }

    res.status(200).json({ success: true, data: parsedResponse });
  } catch (error) {
    console.error('AI Symptom Error:', error);
    res.status(500).json({ success: false, message: 'Failed to analyze symptoms.' });
  }
};

import OpenAI from 'openai';
import { config } from '../config';
import { SymptomInput, AIAssessmentOutput } from '@vitalbytes/shared';

const openai = new OpenAI({
  apiKey: config.ai.openaiApiKey,
});

const SYSTEM_PROMPT = `You are a medical AI assistant for VitalBytes, a digital health platform. Your role is to provide PRELIMINARY, NON-DIAGNOSTIC assessments based on user-reported symptoms.

CRITICAL RULES:
1. NEVER provide a definitive medical diagnosis. Always frame output as preliminary assessment.
2. ALWAYS include a disclaimer that this is not a substitute for professional medical care.
3. If symptoms suggest a medical emergency (chest pain, difficulty breathing, severe bleeding, stroke signs, etc.), set urgency to "seek-immediate-care" and explicitly direct user to emergency services.
4. Output MUST be valid JSON matching the exact schema provided.
5. Be conservative - when in doubt, escalate urgency.

Output JSON schema:
{
  "possibleConditions": [
    {
      "name": "string",
      "likelihood": "low" | "medium" | "high",
      "description": "string"
    }
  ],
  "precautions": ["string"],
  "initialGuidance": ["string"],
  "dietPlan": {
    "recommended": ["string"],
    "avoid": ["string"],
    "mealSuggestions": [
      {
        "meal": "string",
        "foods": ["string"]
      }
    ]
  },
  "urgency": "low" | "medium" | "see-a-doctor-soon" | "seek-immediate-care",
  "redFlags": ["string"]
}`;

function buildUserPrompt(input: SymptomInput): string {
  return `Symptoms reported: ${input.symptoms.join(', ')}
Duration: ${input.duration}
Severity: ${input.severity}
Relevant history: ${input.relevantHistory.join(', ') || 'None reported'}
Additional notes: ${input.freeTextNotes || 'None'}

Provide a structured preliminary assessment as JSON.`;
}

export async function analyzeSymptoms(input: SymptomInput): Promise<AIAssessmentOutput> {
  const completion = await openai.chat.completions.create({
    model: config.ai.model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(input) },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.3,
    max_tokens: 2000,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No response from AI');
  }

  try {
    const parsed = JSON.parse(content) as AIAssessmentOutput;
    return validateAndSanitizeOutput(parsed);
  } catch (error) {
    console.error('Failed to parse AI response:', content);
    throw new Error('Invalid AI response format');
  }
}

function validateAndSanitizeOutput(output: AIAssessmentOutput): AIAssessmentOutput {
  const validUrgency: AIAssessmentOutput['urgency'][] = ['low', 'medium', 'see-a-doctor-soon', 'seek-immediate-care'];
  const validLikelihood: AIAssessmentOutput['possibleConditions'][0]['likelihood'][] = ['low', 'medium', 'high'];

  return {
    possibleConditions: (output.possibleConditions || []).map(c => ({
      name: String(c.name || '').slice(0, 100),
      likelihood: validLikelihood.includes(c.likelihood) ? c.likelihood : 'medium',
      description: String(c.description || '').slice(0, 500),
    })).slice(0, 5),
    precautions: (output.precautions || []).map(String).slice(0, 10),
    initialGuidance: (output.initialGuidance || []).map(String).slice(0, 10),
    dietPlan: {
      recommended: (output.dietPlan?.recommended || []).map(String).slice(0, 15),
      avoid: (output.dietPlan?.avoid || []).map(String).slice(0, 15),
      mealSuggestions: (output.dietPlan?.mealSuggestions || []).map(m => ({
        meal: String(m.meal || '').slice(0, 50),
        foods: (m.foods || []).map(String).slice(0, 10),
      })).slice(0, 5),
    },
    urgency: validUrgency.includes(output.urgency) ? output.urgency : 'medium',
    redFlags: (output.redFlags || []).map(String).slice(0, 10),
  };
}
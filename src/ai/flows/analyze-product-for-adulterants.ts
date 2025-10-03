'use server';
/**
 * @fileOverview Analyzes a food product description and image (optionally) to suggest potential adulterants, safe home tests, and lab tests.
 *
 * - analyzeProductForAdulterants - A function that handles the analysis of a food product for potential adulterants.
 * - AnalyzeProductInput - The input type for the analyzeProductForAdulterants function.
 * - AnalyzeProductOutput - The return type for the analyzeProductForAdulterants function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeProductInputSchema = z.object({
  product: z.string().describe('The name of the food product.'),
  image: z.string().optional().describe(
    "An optional photo of the food product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
  ),
});
export type AnalyzeProductInput = z.infer<typeof AnalyzeProductInputSchema>;

const AnalyzeProductOutputSchema = z.object({
  likely_adulterants: z.array(z.string()).describe('A short list of possible adulterants to check for.'),
  adulterant_profiles: z.array(z.object({
    name: z.string().describe('The name of the adulterant.'),
    description: z.string().describe('A brief description of what the adulterant is and why it is used.'),
    health_risk: z.string().describe('The potential health risks associated with consuming the adulterant.'),
  })).describe('Profiles for each likely adulterant, including description and health risks.'),
  safe_home_tests: z
    .array(
      z.object({
        test_name: z.string().describe('The name of the test.'),
        materials: z.array(z.string()).describe('List of safe household items needed for the test.'),
        steps: z.array(z.string()).describe('Step-by-step instructions for conducting the home test.'),
        what_positive_looks_like: z.string().describe('A short description of what a positive result looks like.'),
      })
    )
    .describe('A list of safe, commonly accepted home tests to check for adulterants.'),
  lab_tests_recommended: z.array(z.string()).describe('A short list of advanced lab tests recommended for detailed analysis.'),
  confidence: z.enum(['High', 'Medium', 'Low']).describe('The confidence level of the analysis.'),
  action_steps: z.array(z.string()).describe('A list of actionable steps the user should take next.'),
  disclaimer: z
    .string()
    .describe('A short safety text recommending lab testing and contacting relevant authorities like FDA/FSSAI.'),
});
export type AnalyzeProductOutput = z.infer<typeof AnalyzeProductOutputSchema>;

export async function analyzeProductForAdulterants(input: AnalyzeProductInput): Promise<AnalyzeProductOutput> {
  return analyzeProductForAdulterantsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeProductForAdulterantsPrompt',
  input: {schema: AnalyzeProductInputSchema},
  output: {schema: AnalyzeProductOutputSchema},
  prompt: `You are an expert Food Safety Assistant. Your task is to provide information on how a user can test for potential adulterants in a food product at home.

You are NOT determining if the food is adulterated. You are providing a guide on HOW TO TEST for it.

Analyze and respond in strict JSON format only, no extra text. Keys in the JSON:

{
  "likely_adulterants": ["short list of possible adulterants to check for"],
  "adulterant_profiles": [
    {
      "name": "Name of adulterant",
      "description": "What it is and why it's used as an adulterant.",
      "health_risk": "Potential health risks."
    }
  ],
  "safe_home_tests": [
    {
      "test_name": "Name of the test",
      "materials": ["list of safe household items"],
      "steps": ["step 1", "step 2", "step 3"],
      "what_positive_looks_like": "short description of a positive result"
    }
  ],
  "lab_tests_recommended": ["short list of advanced lab tests to consider"],
  "confidence": "High/Medium/Low",
  "action_steps": ["list of what user should do next"],
  "disclaimer": "short safety text recommending lab testing and FDA/FSSAI contact for definitive results"
}

Rules:
- The "likely_adulterants" are things the user should test for, not a definitive analysis.
- For each adulterant in "likely_adulterants", provide a profile in "adulterant_profiles".
- Only give safe and commonly accepted home tests (like water test for honey, iodine starch test for milk, etc.).
- For each test, provide a "test_name".
- If no safe home test exists, leave safe_home_tests empty and recommend lab testing.
- Keep responses short, simple, and actionable.
- The "confidence" score refers to the confidence in the recommended tests, not in whether the food is adulterated.
- Never suggest unsafe methods (like burning food, toxic chemicals).

Product: {{{product}}}
{{#if image}}
Image: {{media url=image}}
{{/if}}
`,
});

const analyzeProductForAdulterantsFlow = ai.defineFlow(
  {
    name: 'analyzeProductForAdulterantsFlow',
    inputSchema: AnalyzeProductInputSchema,
    outputSchema: AnalyzeProductOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

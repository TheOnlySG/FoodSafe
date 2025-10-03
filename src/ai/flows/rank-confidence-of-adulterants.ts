'use server';
/**
 * @fileOverview Ranks the confidence of potential food adulterants based on product description and image.
 *
 * - rankConfidenceOfAdulterants - A function that takes product details and returns a ranked list of potential adulterants with confidence levels.
 * - RankConfidenceInput - The input type for the rankConfidenceOfAdulterants function.
 * - RankConfidenceOutput - The return type for the rankConfidenceOfAdulterants function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RankConfidenceInputSchema = z.object({
  product: z.string().describe('The name of the food product.'),
  description: z.string().describe('A detailed description of the food product, including ingredients and origin.'),
  image: z.string().optional().describe(
    'An optional image of the food product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' // Ensure proper escaping for the string literal
  ),
});
export type RankConfidenceInput = z.infer<typeof RankConfidenceInputSchema>;

const RankConfidenceOutputSchema = z.object({
  likely_adulterants: z.array(z.string()).describe('A short list of possible adulterants.'),
  safe_home_tests: z.array(
    z.object({
      materials: z.array(z.string()).describe('List of safe household items needed for the test.'),
      steps: z.array(z.string()).describe('Step-by-step instructions for the home test.'),
      what_positive_looks_like: z.string().describe('A short description of what a positive result looks like.'),
    })
  ).describe('Suggests safe, commonly accepted home tests to check for adulterants.'),
  lab_tests_recommended: z.array(z.string()).describe('A short list of advanced lab tests recommended for detailed analysis.'),
  confidence: z.enum(['High', 'Medium', 'Low']).describe('The confidence level in the adulterant predictions.'),
  action_steps: z.array(z.string()).describe('A list of actionable steps the user should take next.'),
  disclaimer: z.string().describe('A short safety text recommending lab testing and FDA/FSSAI contact.'),
});
export type RankConfidenceOutput = z.infer<typeof RankConfidenceOutputSchema>;

export async function rankConfidenceOfAdulterants(input: RankConfidenceInput): Promise<RankConfidenceOutput> {
  return rankConfidenceOfAdulterantsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'rankConfidenceOfAdulterantsPrompt',
  input: {schema: RankConfidenceInputSchema},
  output: {schema: RankConfidenceOutputSchema},
  prompt: `You are an expert Food Safety Assistant.

You will analyze the food product based on its description and, if available, an image, to identify potential adulterants and suggest appropriate actions.

Product: {{{product}}}
Description: {{{description}}}
{{#if image}}Image: {{media url=image}}{{/if}}

Respond in **strict JSON format** only, no extra text.  
Keys in the JSON:  

{
  "likely_adulterants": ["short list of possible adulterants"],
  "safe_home_tests": [
    {
      "materials": ["list of safe household items"],
      "steps": ["step 1", "step 2", "step 3"],
      "what_positive_looks_like": "short description"
    }
  ],
  "lab_tests_recommended": ["short list of advanced lab tests"],
  "confidence": "High/Medium/Low",
  "action_steps": ["list of what user should do next"],
  "disclaimer": "short safety text recommending lab testing and FDA/FSSAI contact"
}

Rules:
- Only give **safe and commonly accepted home tests** (like water test for honey, iodine starch test for milk, etc.).  
- If no safe test exists, leave 
  safe_home_tests empty and recommend lab testing.  
- Keep responses **short, simple, and actionable**.  
- If unsure or not confident, set 
  "confidence": "Low" and advise contacting authorities.  
- Never suggest unsafe methods (like burning food, toxic chemicals).
`,
});

const rankConfidenceOfAdulterantsFlow = ai.defineFlow(
  {
    name: 'rankConfidenceOfAdulterantsFlow',
    inputSchema: RankConfidenceInputSchema,
    outputSchema: RankConfidenceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

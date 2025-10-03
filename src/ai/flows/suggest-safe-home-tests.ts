'use server';

/**
 * @fileOverview Suggests safe and commonly accepted home tests a user can perform to check for adulterants in food products.
 *
 * - suggestSafeHomeTests - A function that suggests safe home tests based on the product, description, and potential adulterants.
 * - SuggestSafeHomeTestsInput - The input type for the suggestSafeHomeTests function.
 * - SuggestSafeHomeTestsOutput - The return type for the suggestSafeHomeTests function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestSafeHomeTestsInputSchema = z.object({
  product: z.string().describe('The name of the food product.'),
  description: z.string().describe('The user provided description of the food product.'),
  image: z
    .string()
    .optional()
    .describe(
      "An optional photo of the food product, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  likely_adulterants: z.array(z.string()).describe('A list of likely adulterants in the food product.'),
});
export type SuggestSafeHomeTestsInput = z.infer<typeof SuggestSafeHomeTestsInputSchema>;

const SuggestSafeHomeTestsOutputSchema = z.object({
  safe_home_tests: z.array(
    z.object({
      materials: z.array(z.string()).describe('List of safe household items needed for the test.'),
      steps: z.array(z.string()).describe('Step-by-step instructions for conducting the test.'),
      what_positive_looks_like: z.string().describe('Short description of what a positive result looks like.'),
    })
  ).describe('A list of safe and commonly accepted home tests.'),
  lab_tests_recommended: z.array(z.string()).describe('A list of advanced lab tests recommended for detailed analysis.'),
  confidence: z.enum(['High', 'Medium', 'Low']).describe('Confidence level in the suggested tests.'),
  action_steps: z.array(z.string()).describe('List of what user should do next based on the test suggestions.'),
  disclaimer: z.string().describe('Short safety text recommending lab testing and FDA/FSSAI contact.'),
});
export type SuggestSafeHomeTestsOutput = z.infer<typeof SuggestSafeHomeTestsOutputSchema>;

export async function suggestSafeHomeTests(input: SuggestSafeHomeTestsInput): Promise<SuggestSafeHomeTestsOutput> {
  return suggestSafeHomeTestsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestSafeHomeTestsPrompt',
  input: {schema: SuggestSafeHomeTestsInputSchema},
  output: {schema: SuggestSafeHomeTestsOutputSchema},
  prompt: `You are an expert Food Safety Assistant. Your task is to suggest safe and commonly accepted home tests a user can perform to check for adulterants in food products.

You will receive the product name, user description, an optional image, and a list of likely adulterants. Based on this information, suggest relevant home tests.

Only give safe and commonly accepted home tests (like water test for honey, iodine starch test for milk, etc.). If no safe test exists, leave safe_home_tests empty and recommend lab testing.
Keep responses short, simple, and actionable.
If unsure or not confident, set \"confidence\": \"Low\" and advise contacting authorities.
Never suggest unsafe methods (like burning food, toxic chemicals).

Product: {{{product}}}
Description: {{{description}}}
{{#if image}}Image: {{media url=image}}{{/if}}
Likely Adulterants: {{#each likely_adulterants}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

Response Format: JSON
{
  \"safe_home_tests\": [\n    {\n      \"materials\": [\"list of safe household items\"],\n      \"steps\": [\"step 1\", \"step 2\", \"step 3\"],\n      \"what_positive_looks_like\": \"short description\"\n    }\n  ],\n  \"lab_tests_recommended\": [\"short list of advanced lab tests\"],\n  \"confidence\": \"High/Medium/Low\",\n  \"action_steps\": [\"list of what user should do next\"],\n  \"disclaimer\": \"short safety text recommending lab testing and FDA/FSSAI contact\"\n}
`,
});

const suggestSafeHomeTestsFlow = ai.defineFlow(
  {
    name: 'suggestSafeHomeTestsFlow',
    inputSchema: SuggestSafeHomeTestsInputSchema,
    outputSchema: SuggestSafeHomeTestsOutputSchema,
  },
  async input => {
    const {
      safe_home_tests,
      lab_tests_recommended,
      confidence,
      action_steps,
      disclaimer,
    } = (await prompt(input)).output!;
    return {
      safe_home_tests,
      lab_tests_recommended,
      confidence,
      action_steps,
      disclaimer,
    };
  }
);

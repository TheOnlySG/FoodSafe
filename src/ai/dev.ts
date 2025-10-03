import { config } from 'dotenv';
config();

import '@/ai/flows/analyze-product-for-adulterants.ts';
import '@/ai/flows/suggest-safe-home-tests.ts';
import '@/ai/flows/rank-confidence-of-adulterants.ts';
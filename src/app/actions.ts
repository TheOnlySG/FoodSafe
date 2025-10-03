"use server";

import { z } from "zod";
import { analyzeProductForAdulterants } from "@/ai/flows/analyze-product-for-adulterants";
import type { AnalyzeProductOutput } from "@/ai/flows/analyze-product-for-adulterants";

const formSchema = z.object({
  product: z.string().min(2, { message: "Product name must be at least 2 characters."}),
  image: z.string().optional(),
});

export type FormState = {
  message: string;
  data?: AnalyzeProductOutput;
  issues?: string[];
  fieldErrors?: {
    [key: string]: string[] | undefined;
  };
};

export async function analyzeProduct(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = formSchema.safeParse({
    product: formData.get("product"),
    image: formData.get("image"),
  });

  if (!validatedFields.success) {
    return {
      message: "Please check the form for errors.",
      fieldErrors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  try {
    const result = await analyzeProductForAdulterants(validatedFields.data);
    return {
      message: "success",
      data: result,
    };
  } catch (error) {
    console.error(error);
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred during analysis. Please try again later.";
    return {
      message: errorMessage,
    };
  }
}

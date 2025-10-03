"use client";

import { useState } from "react";
import Image from "next/image";
import { Logo } from "@/components/icons";
import { FoodSafeForm } from "@/components/food-safe-form";
import { AnalysisResults } from "@/components/analysis-results";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import type { AnalyzeProductOutput } from "@/ai/flows/analyze-product-for-adulterants";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Card, CardContent } from "@/components/ui/card";
import { TestTube } from "lucide-react";

export default function Home() {
  const [results, setResults] = useState<AnalyzeProductOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const heroImage = PlaceHolderImages.find((p) => p.id === "hero-image");

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <div className="container mx-auto flex items-center gap-2">
          <Logo className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold text-foreground">
            FoodSafe Assistant
          </h1>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 md:p-8">
        <div className="relative w-full h-48 md:h-64 rounded-xl overflow-hidden mb-8 shadow-lg">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              data-ai-hint={heroImage.imageHint}
              fill
              className="object-cover"
              priority
            />
          )}
          <div className="absolute inset-0 bg-black/50 flex flex-col justify-center items-center text-center p-4">
            <h2 className="text-3xl md:text-5xl font-bold text-white drop-shadow-md">
              Your AI-Powered Food Safety Partner
            </h2>
            <p className="mt-2 text-lg text-white/90 max-w-2xl">
              Identify potential adulterants in your food with a simple
              analysis.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2">
            <FoodSafeForm setResults={setResults} setIsLoading={setIsLoading} />
          </div>
          <div className="lg:col-span-3">
            {isLoading && <LoadingSkeleton />}
            {!isLoading && results && <AnalysisResults results={results} />}
            {!isLoading && !results && (
              <Card className="w-full h-full flex flex-col justify-center items-center min-h-[400px] border-dashed">
                <CardContent className="text-center">
                  <div className="p-4 bg-muted rounded-full inline-block mb-4">
                    <TestTube className="w-10 h-10 text-muted-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold">
                    Analysis report will appear here
                  </h3>
                  <p className="text-muted-foreground mt-1">
                    Fill out the form to get started.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <footer className="py-6 mt-12 border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} FoodSafe Assistant. All rights
            reserved.
          </p>
          <p className="mt-1">
            This tool provides suggestions and is not a substitute for
            professional lab testing.
          </p>
        </div>
      </footer>
    </div>
  );
}

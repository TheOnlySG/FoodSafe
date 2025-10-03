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
import { TestTube, RefreshCw } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [results, setResults] = useState<AnalyzeProductOutput | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const heroImage = PlaceHolderImages.find((p) => p.id === "hero-image");

  const showForm = !results && !isLoading;
  const showResults = results && !isLoading;
  const showInitialPlaceholder = !results && !isLoading;

  const handleNewTest = () => {
    setResults(null);
  };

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
          <AnimatePresence mode="wait">
            {showForm && (
              <motion.div
                key="form"
                className="lg:col-span-2"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <FoodSafeForm
                  setResults={setResults}
                  setIsLoading={setIsLoading}
                />
              </motion.div>
            )}
          </AnimatePresence>

          <div
            className={
              showResults || isLoading
                ? "lg:col-span-5"
                : "lg:col-span-3"
            }
          >
            <AnimatePresence mode="wait">
              {isLoading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <LoadingSkeleton />
                </motion.div>
              )}
              {showResults && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <AnalysisResults results={results!} />
                  <div className="text-center mt-8">
                    <Button onClick={handleNewTest}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Start New Test
                    </Button>
                  </div>
                </motion.div>
              )}
              {showInitialPlaceholder && (
                <motion.div
                  key="placeholder"
                  className="h-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <Card className="w-full h-full flex flex-col justify-center items-center min-h-[400px] border-dashed">
                    <CardContent className="text-center">
                      <div className="p-4 bg-muted rounded-full inline-block mb-4">
                        <TestTube className="w-10 h-10 text-muted-foreground" />
                      </div>
                      <h3 className="text-xl font-semibold">
                        Home Testing Guide will appear here
                      </h3>
                      <p className="text-muted-foreground mt-1">
                        Fill out the form to get started.
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="py-6 mt-12 border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>
            &copy; {new Date().getFullYear()} FoodSafe Assistant. Developed by{" "}
            <a
              href="http://www.linkedin.com/in/spandan-ghodke-7636ba32b"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              Spandan Ghodke
            </a>
            .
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

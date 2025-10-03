"use client";

import { useState, useRef, ChangeEvent, useEffect, useActionState } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { Upload, X, Loader2, Sparkles, TestTube } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { analyzeProduct, FormState } from "@/app/actions";
import type { AnalyzeProductOutput } from "@/ai/flows/analyze-product-for-adulterants";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type FormProps = {
  setResults: (results: AnalyzeProductOutput | null) => void;
  setIsLoading: (isLoading: boolean) => void;
};

const initialState: FormState = {
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full">
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <TestTube className="mr-2 h-4 w-4" />
          Analyze Product
        </>
      )}
    </Button>
  );
}

const productOptions = ["Milk", "Paneer", "Oil"];

export function FoodSafeForm({ setResults, setIsLoading }: FormProps) {
  const [state, formAction] = useActionState(analyzeProduct, initialState);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageValue, setImageValue] = useState<string>("");
  const [product, setProduct] = useState<string>("");
  const [customProduct, setCustomProduct] = useState<string>("");
  const [showCustomProductInput, setShowCustomProductInput] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        toast({
          variant: 'destructive',
          title: 'Image too large',
          description: 'Please upload an image smaller than 4MB.',
        });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImagePreview(result);
        setImageValue(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageValue("");
    const fileInput = formRef.current?.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  useEffect(() => {
    if (state.message === 'success' && state.data) {
        setResults(state.data);
        setIsLoading(false);
        formRef.current?.reset();
        removeImage();
        setProduct("");
        setCustomProduct("");
        setShowCustomProductInput(false);
    } else if (state.message && state.message !== 'success') {
        toast({
            variant: "destructive",
            title: "An error occurred",
            description: state.message,
        })
        setIsLoading(false);
    }
  }, [state, setResults, setIsLoading, toast]);

  const wrappedAction = (formData: FormData) => {
    setIsLoading(true);
    setResults(null);
    formData.set("image", imageValue);
    const finalProduct = showCustomProductInput ? customProduct : product;
    formData.set("product", finalProduct);

    if (!finalProduct) {
        toast({
            variant: "destructive",
            title: "Product not selected",
            description: "Please select a product or enter a custom one.",
        });
        setIsLoading(false);
        return;
    }
    
    formAction(formData);
  };
  
  const handleProductChange = (value: string) => {
    setProduct(value);
    setShowCustomProductInput(false);
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Check Your Food</CardTitle>
        <CardDescription>
          Select a product to check for common adulterants.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form ref={formRef} action={wrappedAction} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="product">Product Name</Label>
             <Select value={product} onValueChange={handleProductChange}>
              <SelectTrigger id="product">
                <SelectValue placeholder="Select a product..." />
              </SelectTrigger>
              <SelectContent>
                {productOptions.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
              </SelectContent>
            </Select>

            <Button 
                variant="outline" 
                className={cn(
                    "w-full mt-2 transition-all",
                    showCustomProductInput && "ring-2 ring-primary"
                )} 
                onClick={(e) => {
                    e.preventDefault();
                    setShowCustomProductInput(!showCustomProductInput);
                    setProduct("");
                }}
            >
                <Sparkles className="mr-2 h-4 w-4 text-primary" />
                Other (AI Powered)
            </Button>
            
            {showCustomProductInput && (
                <div className="pt-2">
                    <Input
                        name="custom-product"
                        placeholder="Enter product name (e.g., Coffee Powder)"
                        value={customProduct}
                        onChange={(e) => setCustomProduct(e.target.value)}
                        className="mt-2"
                    />
                </div>
            )}
            {state.fieldErrors?.product && <p className="text-sm font-medium text-destructive">{state.fieldErrors.product}</p>}
          </div>

          <div className="space-y-2">
            <Label>Product Image <span className="text-muted-foreground text-xs">(still in development phase)</span></Label>
            <Input
              id="image-upload"
              name="image-file"
              type="file"
              className="hidden"
              onChange={handleImageChange}
              accept="image/*"
            />
            <Label
              htmlFor="image-upload"
              className="relative flex items-center justify-center w-full h-32 border-2 border-dashed rounded-md cursor-pointer hover:bg-muted/50"
            >
              {imagePreview ? (
                <>
                  <Image
                    src={imagePreview}
                    alt="Image preview"
                    fill
                    className="object-contain rounded-md p-2"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-1 right-1 bg-background/50 hover:bg-background/80 rounded-full h-6 w-6 z-10"
                    onClick={(e) => {
                      e.preventDefault();
                      removeImage();
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <div className="text-center text-muted-foreground">
                  <Upload className="mx-auto h-8 w-8" />
                  <p className="text-sm mt-2">Click to upload an image</p>
                  <p className="text-xs">Max 4MB</p>
                </div>
              )}
            </Label>
          </div>
          <SubmitButton />
        </form>
      </CardContent>
    </Card>
  );
}

import {
  AlertCircle,
  FlaskConical,
  Home,
  ListChecks,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import type { AnalyzeProductOutput } from "@/ai/flows/analyze-product-for-adulterants";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type AnalysisResultsProps = {
  results: AnalyzeProductOutput;
};

const ConfidenceBadge = ({ confidence }: { confidence: string }) => {
  const variant =
    confidence === "High"
      ? "destructive"
      : confidence === "Medium"
      ? "secondary"
      : "default";
  
  const text =
    confidence === "High"
      ? "High Confidence"
      : confidence === "Medium"
      ? "Medium Confidence"
      : "Low Confidence";

  const colorClass = 
    confidence === "High"
        ? "bg-destructive/10 text-destructive border-destructive/20"
        : confidence === "Medium"
        ? "bg-secondary text-secondary-foreground border-border"
        : "bg-primary/10 text-primary border-primary/20";


  return <Badge className={`border ${colorClass}`}>{text}</Badge>;
};

export function AnalysisResults({ results }: AnalysisResultsProps) {
  const {
    likely_adulterants,
    safe_home_tests,
    lab_tests_recommended,
    confidence,
    action_steps,
    disclaimer,
  } = results;

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle>Analysis Report</CardTitle>
            <CardDescription>
              Based on the information provided.
            </CardDescription>
          </div>
          <ConfidenceBadge confidence={confidence} />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center">
            <AlertCircle className="mr-2 h-5 w-5 text-destructive" />
            Likely Adulterants
          </h3>
          {likely_adulterants.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {likely_adulterants.map((adulterant) => (
                <Badge key={adulterant} variant="outline">
                  {adulterant}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No likely adulterants identified.
            </p>
          )}
        </div>

        <Separator />

        <div className="space-y-4">
          <h3 className="font-semibold flex items-center">
            <Home className="mr-2 h-5 w-5 text-accent-foreground" />
            Safe Home Tests
          </h3>
          {safe_home_tests.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {safe_home_tests.map((test, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger>Test for {likely_adulterants[index] || `Adulterant ${index+1}`}</AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-2">
                    <div>
                      <h4 className="font-medium text-sm mb-1">Materials Needed:</h4>
                      <ul className="list-disc list-inside text-muted-foreground text-sm">
                        {test.materials.map((material) => (
                          <li key={material}>{material}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-medium text-sm mb-1">Steps:</h4>
                      <ol className="list-decimal list-inside text-muted-foreground text-sm space-y-1">
                        {test.steps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                    <div>
                        <h4 className="font-medium text-sm mb-1">Positive Result:</h4>
                        <p className="text-muted-foreground text-sm">
                            {test.what_positive_looks_like}
                        </p>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="text-sm text-muted-foreground">
              No simple & safe home tests are recommended. Please consider
              professional lab testing for accurate results.
            </p>
          )}
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="font-semibold flex items-center">
            <FlaskConical className="mr-2 h-5 w-5 text-primary" />
            Recommended Lab Tests
          </h3>
          {lab_tests_recommended.length > 0 ? (
            <ul className="list-disc list-inside text-muted-foreground text-sm space-y-1">
              {lab_tests_recommended.map((test) => (
                <li key={test}>{test}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No specific lab tests are recommended at this time.
            </p>
          )}
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="font-semibold flex items-center">
            <ListChecks className="mr-2 h-5 w-5 text-primary" />
            Recommended Next Steps
          </h3>
          {action_steps.length > 0 ? (
            <ul className="list-disc list-inside text-muted-foreground text-sm space-y-1">
              {action_steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No specific actions are recommended at this time.
            </p>
          )}
        </div>
        
        <Alert>
          <ShieldCheck className="h-4 w-4" />
          <AlertTitle>Disclaimer</AlertTitle>
          <AlertDescription>
            {disclaimer}
          </AlertDescription>
        </Alert>

      </CardContent>
    </Card>
  );
}

import {
  AlertCircle,
  FlaskConical,
  Home,
  ListChecks,
  ShieldCheck,
  BookUser,
  HeartPulse,
  Info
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
  const colorClass = 
    confidence === "High"
        ? "bg-red-500/10 text-red-400 border-red-500/20"
        : confidence === "Medium"
        ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
        : "bg-green-500/10 text-green-400 border-green-500/20";

  const text = `Suggestion Confidence: ${confidence}`;

  return <Badge className={`border text-xs ${colorClass}`}>{text}</Badge>;
};

export function AnalysisResults({ results }: AnalysisResultsProps) {
  const {
    likely_adulterants,
    adulterant_profiles,
    safe_home_tests,
    lab_tests_recommended,
    confidence,
    action_steps,
    disclaimer,
  } = results;

  return (
    <Card className="w-full animate-fade-in">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-2xl">Home Testing Guide</CardTitle>
            <CardDescription>
              A guide to help you test for common adulterants at home.
            </CardDescription>
          </div>
          <ConfidenceBadge confidence={confidence} />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <h3 className="font-semibold flex items-center text-lg">
            <AlertCircle className="mr-2 h-5 w-5 text-yellow-400" />
            Potential Adulterants to Check For
          </h3>
          {likely_adulterants.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {likely_adulterants.map((adulterant) => (
                <Badge key={adulterant} variant="secondary">
                  {adulterant}
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No common adulterants were identified for this product type.
            </p>
          )}
        </div>
        
        {adulterant_profiles && adulterant_profiles.length > 0 && (
          <>
          <Separator/>
          <div className="space-y-4">
              <h3 className="font-semibold flex items-center text-lg">
                <BookUser className="mr-2 h-5 w-5 text-primary" />
                Adulterant Profiles
              </h3>
              <Accordion type="single" collapsible className="w-full">
              {adulterant_profiles.map((profile, index) => (
                <AccordionItem value={`profile-${index}`} key={index}>
                  <AccordionTrigger className="text-base">{profile.name}</AccordionTrigger>
                  <AccordionContent className="space-y-4 pt-2">
                    <div className="flex items-start gap-3">
                      <Info className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm mb-1">Description:</h4>
                        <p className="text-muted-foreground text-sm">
                            {profile.description}
                        </p>
                      </div>
                    </div>
                     <div className="flex items-start gap-3">
                      <HeartPulse className="h-4 w-4 mt-1 text-destructive/80 flex-shrink-0" />
                      <div>
                        <h4 className="font-medium text-sm mb-1 text-destructive/80">Health Risk:</h4>
                        <p className="text-muted-foreground text-sm">
                            {profile.health_risk}
                        </p>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
          </>
        )}

        <Separator />

        <div className="space-y-4">
          <h3 className="font-semibold flex items-center text-lg">
            <Home className="mr-2 h-5 w-5 text-primary" />
            Safe Home Tests
          </h3>
          {safe_home_tests.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {safe_home_tests.map((test, index) => (
                <AccordionItem value={`item-${index}`} key={index}>
                  <AccordionTrigger className="text-base">{test.test_name}</AccordionTrigger>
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
                        <h4 className="font-medium text-sm mb-1">What a Positive Result Looks Like:</h4>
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
          <h3 className="font-semibold flex items-center text-lg">
            <FlaskConical className="mr-2 h-5 w-5 text-primary" />
            Professional Lab Tests to Consider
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
          <h3 className="font-semibold flex items-center text-lg">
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
        
        <Alert variant="destructive" className="bg-destructive/10">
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

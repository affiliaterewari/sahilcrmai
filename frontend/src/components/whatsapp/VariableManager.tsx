import { useState, useEffect, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Plus, Variable } from "lucide-react";

interface TemplateVariable {
  variable: string;
  description: string;
  exampleValue: string;
}

interface VariableManagerProps {
  content: string;
  onInsertVariable: (variable: string) => void;
}

// Predefined variable suggestions
const VARIABLE_SUGGESTIONS = [
  { label: "Customer Name", variable: "{{1}}", defaultDescription: "Customer Name", defaultExample: "Rahul" },
  { label: "Property Name", variable: "{{2}}", defaultDescription: "Property Name", defaultExample: "Green Valley Villa" },
  { label: "Visit Date", variable: "{{3}}", defaultDescription: "Visit Date", defaultExample: "15 March 2024" },
  { label: "Agent Name", variable: "{{4}}", defaultDescription: "Agent Name", defaultExample: "Priya Sharma" },
  { label: "Amount", variable: "{{5}}", defaultDescription: "Amount", defaultExample: "₹50,00,000" },
  { label: "Location", variable: "{{6}}", defaultDescription: "Location", defaultExample: "Mumbai" },
];

// Default descriptions and examples for auto-detected variables
const DEFAULT_VARIABLE_DATA: Record<string, { description: string; example: string }> = {
  "{{1}}": { description: "Customer Name", example: "Rahul" },
  "{{2}}": { description: "Property Name", example: "Green Valley Villa" },
  "{{3}}": { description: "Visit Date", example: "15 March 2024" },
  "{{4}}": { description: "Agent Name", example: "Priya Sharma" },
  "{{5}}": { description: "Amount", example: "₹50,00,000" },
  "{{6}}": { description: "Location", example: "Mumbai" },
  "{{7}}": { description: "Reference Number", example: "REF-2024-001" },
  "{{8}}": { description: "Company Name", example: "RealAI Properties" },
  "{{9}}": { description: "Phone Number", example: "+91 98765 43210" },
  "{{10}}": { description: "Email", example: "contact@example.com" },
};

export function VariableManager({ content, onInsertVariable }: VariableManagerProps) {
  const [variables, setVariables] = useState<TemplateVariable[]>([]);
  const [isInsertOpen, setIsInsertOpen] = useState(false);

  // Detect variables from content
  const detectedVariables = useMemo(() => {
    const regex = /\{\{(\d+)\}\}/g;
    const matches = content.match(regex) || [];
    const unique = [...new Set(matches)];
    // Sort by number
    return unique.sort((a, b) => {
      const numA = parseInt(a.replace(/\D/g, ""));
      const numB = parseInt(b.replace(/\D/g, ""));
      return numA - numB;
    });
  }, [content]);

  // Sync variables state with detected variables
  useEffect(() => {
    setVariables(prev => {
      const newVariables: TemplateVariable[] = [];
      
      for (const varStr of detectedVariables) {
        const existing = prev.find(v => v.variable === varStr);
        if (existing) {
          newVariables.push(existing);
        } else {
          const defaults = DEFAULT_VARIABLE_DATA[varStr] || { description: "", example: "" };
          newVariables.push({
            variable: varStr,
            description: defaults.description,
            exampleValue: defaults.example,
          });
        }
      }
      
      return newVariables;
    });
  }, [detectedVariables]);

  // Update variable data
  const updateVariable = (variable: string, field: "description" | "exampleValue", value: string) => {
    setVariables(prev =>
      prev.map(v => v.variable === variable ? { ...v, [field]: value } : v)
    );
  };

  // Get preview text with variables replaced by example values
  const getPreviewText = useMemo(() => {
    let previewText = content;
    for (const v of variables) {
      if (v.exampleValue) {
        previewText = previewText.replace(new RegExp(v.variable.replace(/[{}]/g, "\\$&"), "g"), v.exampleValue);
      }
    }
    return previewText;
  }, [content, variables]);

  // Handle insert variable
  const handleInsertVariable = (variable: string) => {
    onInsertVariable(variable);
    setIsInsertOpen(false);
  };

  // Get the next variable number
  const getNextVariableNumber = () => {
    if (detectedVariables.length === 0) return 1;
    const numbers = detectedVariables.map(v => parseInt(v.replace(/\D/g, "")));
    return Math.max(...numbers) + 1;
  };

  // Get available suggestions (not yet used)
  const availableSuggestions = VARIABLE_SUGGESTIONS.filter(s => {
    const num = parseInt(s.variable.replace(/\D/g, ""));
    return num <= getNextVariableNumber();
  });

  return (
    <div className="space-y-4">
      {/* Insert Variable Button */}
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">Insert Variable</Label>
        <Popover open={isInsertOpen} onOpenChange={setIsInsertOpen}>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="gap-1">
              <Plus className="h-3 w-3" />
              Add Variable
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-64 p-2" align="end">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground px-2 py-1">Click to insert variable</p>
              {availableSuggestions.map((suggestion) => (
                <button
                  key={suggestion.variable}
                  type="button"
                  onClick={() => handleInsertVariable(suggestion.variable)}
                  className="w-full text-left px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors flex items-center justify-between"
                >
                  <span>{suggestion.label}</span>
                  <span className="text-xs text-muted-foreground font-mono">{suggestion.variable}</span>
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Variables Table */}
      {variables.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[100px]">Variable</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Example Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {variables.map((v) => (
                    <TableRow key={v.variable}>
                      <TableCell className="font-mono text-xs text-primary">{v.variable}</TableCell>
                      <TableCell>
                        <Input
                          value={v.description}
                          onChange={(e) => updateVariable(v.variable, "description", e.target.value)}
                          placeholder="Enter description"
                          className="h-8 text-sm"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={v.exampleValue}
                          onChange={(e) => updateVariable(v.variable, "exampleValue", e.target.value)}
                          placeholder="Enter example"
                          className="h-8 text-sm"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Preview with Variables */}
      {variables.length > 0 && content && (
        <div className="space-y-2">
          <Label className="text-sm font-medium flex items-center gap-2">
            <Variable className="h-4 w-4" />
            Preview with Example Values
          </Label>
          <div className="bg-muted/50 rounded-lg p-3 border border-border">
            <p className="text-sm text-foreground whitespace-pre-wrap">{getPreviewText || "Preview will appear here..."}</p>
          </div>
        </div>
      )}

      {/* Empty State */}
      {variables.length === 0 && (
        <div className="text-center py-4 text-muted-foreground">
          <Variable className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No variables detected</p>
          <p className="text-xs">Use {"{{1}}"}, {"{{2}}"}, etc. in your message</p>
        </div>
      )}
    </div>
  );
}

export function formatContentWithVariables(content: string, variables: TemplateVariable[]): string {
  let result = content;
  for (const v of variables) {
    if (v.exampleValue) {
      result = result.replace(new RegExp(v.variable.replace(/[{}]/g, "\\$&"), "g"), v.exampleValue);
    }
  }
  return result;
}

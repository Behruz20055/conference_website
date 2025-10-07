"use client";

import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface CertificateTemplateProps {
  participantName: string;
  onParticipantNameChange: (name: string) => void;
}

const CertificateTemplate: React.FC<CertificateTemplateProps> = ({
  participantName,
  onParticipantNameChange
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCertificateUrl, setGeneratedCertificateUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateCertificate = async () => {
    if (!participantName.trim()) {
      setError('Please enter a participant name');
      return;
    }

    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/generate-certificate/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          participantName: participantName.trim()
        })
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedCertificateUrl(`http://localhost:8000${data.certificate_url}`);
        setError(null);
      } else {
        setError(data.error || 'Failed to generate certificate');
      }
    } catch (err) {
      console.error('Certificate generation error:', err);
      setError('Failed to generate certificate. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadCertificate = () => {
    if (generatedCertificateUrl) {
      const link = document.createElement('a');
      link.href = generatedCertificateUrl;
      link.download = `certificate_${participantName.replace(/\s+/g, '_')}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Certificate Generator</CardTitle>
        <CardDescription>
          Enter participant name to generate a personalized certificate
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="participantName">Participant Name</Label>
          <Input
            id="participantName"
            value={participantName}
            onChange={(e) => onParticipantNameChange(e.target.value)}
            placeholder="Enter participant full name"
            className="text-lg"
          />
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="flex gap-4">
          <Button 
            onClick={generateCertificate}
            disabled={isGenerating || !participantName.trim()}
            className="flex-1"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Certificate'
            )}
          </Button>
          
          {generatedCertificateUrl && (
            <Button 
              onClick={downloadCertificate}
              variant="outline"
              className="flex-1"
            >
              Download Certificate
            </Button>
          )}
        </div>

        {generatedCertificateUrl && (
          <div className="mt-6">
            <Label>Generated Certificate Preview:</Label>
            <div className="mt-2 border rounded-lg overflow-hidden bg-gray-50">
              <img 
                src={generatedCertificateUrl} 
                alt="Generated Certificate" 
                className="w-full h-auto max-h-96 object-contain"
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CertificateTemplate;
"use client";

import { Great_Vibes } from "next/font/google";
import { CERTIFICATE_CONFIG, getOverlayStyle } from "@/config/certificateConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCertificateDate } from "@/lib/utils";

const certificateScript = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-certificate-script",
});

export function CertificatePreviewCard({ certificateData }) {
  return (
    <Card className="rounded-2xl border border-slate-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-slate-900">Certificate Preview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div
            className={`relative mx-auto w-full bg-white ${certificateScript.variable}`}
            style={{
              maxWidth: `${CERTIFICATE_CONFIG.preview.maxWidthPx}px`,
              aspectRatio: `${CERTIFICATE_CONFIG.page.aspectRatio}`,
              backgroundImage: `url(${CERTIFICATE_CONFIG.backgroundImage})`,
              backgroundSize: "100% 100%",
              backgroundPosition: "top left",
              backgroundRepeat: "no-repeat",
            }}
          >
            <div style={getOverlayStyle(CERTIFICATE_CONFIG.text.memberName)}>
              {certificateData.memberName}
            </div>
            <div style={getOverlayStyle(CERTIFICATE_CONFIG.text.issueDate)}>
              {`Date: ${formatCertificateDate(certificateData.issueDate)}`}
            </div>
            <div style={getOverlayStyle(CERTIFICATE_CONFIG.text.certificateNo)}>
              {`Cert. No: ${certificateData.certificateNo}`}
            </div>
          </div>
        </div>

        <Separator className="my-5" />

        <div className="grid grid-cols-1 gap-3 text-sm text-slate-700 sm:grid-cols-2">
          <p><span className="font-semibold">Certificate No:</span> {certificateData.certificateNo}</p>
          <p><span className="font-semibold">Date:</span> {formatCertificateDate(certificateData.issueDate)}</p>
        </div>
      </CardContent>
    </Card>
  );
}

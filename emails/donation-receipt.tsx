import {
    Html,
    Head,
    Body,
    Container,
    Text,
    Heading,
    Button,
    Hr,
    Section,
} from "@react-email/components";
import { format } from "date-fns";
import { rootEmailStyles } from "./emailStyles";

interface DonationReceiptEmailProps {
    donorName: string;
    amount: number;
    receiptNumber: string;
    date: Date;
    purpose?: string;
}

export default function DonationReceiptEmail({
    donorName,
    amount,
    receiptNumber,
    date,
    purpose,
}: DonationReceiptEmailProps) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const formattedAmount = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(amount);

    return (
        <Html>
            <Head />
            <Body style={bodyStyle}>
                <Container style={containerStyle}>
                    <Section style={headerStyle}>
                        <Heading style={orgNameStyle}>Nirashray Foundation</Heading>
                        <Text style={taglineStyle}>Empowering Lives, Building Hope</Text>
                    </Section>

                    <Section style={contentStyle}>
                        <Heading style={h2Style}>Thank You for Your Donation! 💙</Heading>
                        <Text style={textStyle}>Dear {donorName},</Text>
                        <Text style={textStyle}>
                            Your heartfelt contribution of <strong>{formattedAmount}</strong> has been received
                            successfully. Your generosity helps us make a real difference in the lives of those
                            who need it most.
                        </Text>

                        {/* Receipt box */}
                        <Section style={receiptBoxStyle}>
                            <Text style={receiptTitleStyle}>Donation Receipt</Text>
                            <Text style={receiptRowStyle}><strong>Receipt No:</strong> {receiptNumber}</Text>
                            <Text style={receiptRowStyle}><strong>Date:</strong> {format(date, "dd MMM yyyy")}</Text>
                            <Text style={receiptRowStyle}><strong>Amount:</strong> {formattedAmount}</Text>
                            {purpose && <Text style={receiptRowStyle}><strong>Purpose:</strong> {purpose}</Text>}
                        </Section>

                        <Text style={infoTextStyle}>
                            This receipt is valid for claiming tax exemption under Section 80G of the Income Tax Act, 1961.
                        </Text>

                        <Button href={`${appUrl}/member/donations`} style={buttonStyle}>
                            View Donation History
                        </Button>

                        <Hr style={hrStyle} />
                        <Text style={quoteStyle}>
                            &quot;No one has ever become poor by giving.&quot; — Anne Frank
                        </Text>
                    </Section>

                    <Section style={footerStyle}>
                        <Text style={footerSmallStyle}>
                            © 2026 Nirashray Foundation. All rights reserved.
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
}

const bodyStyle = rootEmailStyles.body;
const containerStyle = rootEmailStyles.container;
const headerStyle = rootEmailStyles.header;
const orgNameStyle = rootEmailStyles.orgName;
const taglineStyle = rootEmailStyles.tagline;
const contentStyle = rootEmailStyles.content;
const h2Style = rootEmailStyles.h2;
const textStyle = rootEmailStyles.text;
const receiptBoxStyle = { backgroundColor: "#EFF6FF", border: "1px solid #BFDBFE", borderRadius: "8px", padding: "20px", margin: "24px 0" };
const receiptTitleStyle = { color: "#1E40AF", fontSize: "16px", fontWeight: "bold", marginBottom: "12px" };
const receiptRowStyle = { color: "#374151", fontSize: "14px", margin: "6px 0" };
const infoTextStyle = { color: "#6B7280", fontSize: "13px", fontStyle: "italic", marginBottom: "24px" };
const buttonStyle = rootEmailStyles.button;
const hrStyle = rootEmailStyles.hr;
const quoteStyle = rootEmailStyles.quote;
const footerStyle = rootEmailStyles.footer;
const footerSmallStyle = rootEmailStyles.footerSmall;

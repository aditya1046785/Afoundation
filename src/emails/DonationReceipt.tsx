import {
    Body,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Preview,
    Section,
    Text,
} from "@react-email/components";
import { formatCurrency } from "@/lib/utils";
import { srcEmailStyles } from "./emailStyles";

interface DonationReceiptProps {
    donorName: string;
    amount: number;
    receiptNumber: string;
    purpose: string;
    date: string;
    transactionId: string;
    wants80G?: boolean;
}

export function DonationReceiptEmail({
    donorName,
    amount,
    receiptNumber,
    purpose,
    date,
    transactionId,
    wants80G,
}: DonationReceiptProps) {
    return (
        <Html>
            <Head />
            <Preview>Your donation receipt from Nirashray Foundation</Preview>
            <Body style={bodyStyle}>
                <Container style={containerStyle}>
                    <Section style={headerStyle}>
                        <Heading style={titleStyle}>Nirashray Foundation</Heading>
                        <Text style={subtitleStyle}>Donation Receipt</Text>
                    </Section>

                    <Section style={contentStyle}>
                        <Text style={greetingStyle}>Dear {donorName},</Text>
                        <Text style={textStyle}>
                            Thank you for your generous donation. Your contribution helps us create lasting positive change in communities.
                        </Text>

                        <Section style={detailsBoxStyle}>
                            <Text style={detailLabel}>Receipt Number</Text>
                            <Text style={detailValue}>{receiptNumber}</Text>
                            <Hr style={dividerStyle} />
                            <Text style={detailLabel}>Amount</Text>
                            <Text style={{ ...detailValue, fontSize: "24px", color: "#059669" }}>{formatCurrency(amount)}</Text>
                            <Hr style={dividerStyle} />
                            <Text style={detailLabel}>Purpose</Text>
                            <Text style={detailValue}>{purpose}</Text>
                            <Hr style={dividerStyle} />
                            <Text style={detailLabel}>Date</Text>
                            <Text style={detailValue}>{date}</Text>
                            <Hr style={dividerStyle} />
                            <Text style={detailLabel}>Transaction ID</Text>
                            <Text style={detailValue}>{transactionId}</Text>
                        </Section>

                        {wants80G && <Text style={textStyle}>
                            This receipt is eligible for tax exemption under Section 80G of the Income Tax Act.
                        </Text>}

                        <Text style={footerTextStyle}>
                            With gratitude,<br />
                            Nirashray Foundation
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
}

const bodyStyle = srcEmailStyles.body;
const containerStyle = srcEmailStyles.container;
const headerStyle = { ...srcEmailStyles.header, backgroundColor: "#1e3a8a" };
const titleStyle = { ...srcEmailStyles.title, fontSize: "24px" };
const subtitleStyle = { color: "#93c5fd", fontSize: "14px", margin: "4px 0 0" };
const contentStyle = srcEmailStyles.content;
const greetingStyle = srcEmailStyles.greeting;
const textStyle = srcEmailStyles.text;
const detailsBoxStyle = srcEmailStyles.detailsBox;
const detailLabel = srcEmailStyles.detailLabel;
const detailValue = srcEmailStyles.detailValue;
const dividerStyle = srcEmailStyles.divider;
const footerTextStyle = srcEmailStyles.footerText;

export default DonationReceiptEmail;

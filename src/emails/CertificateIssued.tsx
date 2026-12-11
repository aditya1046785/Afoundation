import {
    Body,
    Container,
    Head,
    Heading,
    Html,
    Preview,
    Section,
    Text,
} from "@react-email/components";

import { srcEmailStyles } from "./emailStyles";

interface CertificateIssuedProps {
    name: string;
    certificateType: string;
    certificateNo: string;
}

export function CertificateIssuedEmail({ name, certificateType, certificateNo }: CertificateIssuedProps) {
    return (
        <Html>
            <Head />
            <Preview>Your {certificateType} certificate is ready!</Preview>
            <Body style={bodyStyle}>
                <Container style={containerStyle}>
                    <Section style={headerStyle}>
                        <Heading style={titleStyle}>🏆 Certificate Issued!</Heading>
                    </Section>
                    <Section style={contentStyle}>
                        <Text style={greetingStyle}>Dear {name},</Text>
                        <Text style={textStyle}>
                            We are pleased to inform you that your <strong>{certificateType}</strong> certificate has been issued.
                        </Text>
                        <Section style={detailsBoxStyle}>
                            <Text style={detailLabel}>Certificate Number</Text>
                            <Text style={{ ...detailValue, color: "#1e40af" }}>{certificateNo}</Text>
                        </Section>
                        <Text style={textStyle}>
                            You can view and download your certificate from your member dashboard.
                        </Text>
                        <Text style={footerTextStyle}>
                            Best regards,<br />
                            Nirashray Foundation Team
                        </Text>
                    </Section>
                </Container>
            </Body>
        </Html>
    );
}

const bodyStyle = srcEmailStyles.body;
const containerStyle = srcEmailStyles.container;
const headerStyle = { ...srcEmailStyles.header, backgroundColor: "#059669" };
const titleStyle = srcEmailStyles.title;
const contentStyle = srcEmailStyles.content;
const greetingStyle = srcEmailStyles.greeting;
const textStyle = srcEmailStyles.text;
const detailsBoxStyle = srcEmailStyles.detailsBox;
const detailLabel = srcEmailStyles.detailLabel;
const detailValue = { ...srcEmailStyles.detailValue, fontSize: "20px", margin: "4px 0" };
const footerTextStyle = srcEmailStyles.footerText;

export default CertificateIssuedEmail;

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

import { srcEmailStyles } from "./emailStyles";

interface WelcomeEmailProps {
    name: string;
    memberId: string;
    membershipType: string;
}

export function WelcomeEmail({ name, memberId, membershipType }: WelcomeEmailProps) {
    return (
        <Html>
            <Head />
            <Preview>Welcome to Nirashray Foundation!</Preview>
            <Body style={bodyStyle}>
                <Container style={containerStyle}>
                    <Section style={headerStyle}>
                        <Heading style={titleStyle}>🎉 Welcome to Nirashray Foundation!</Heading>
                    </Section>

                    <Section style={contentStyle}>
                        <Text style={greetingStyle}>Dear {name},</Text>
                        <Text style={textStyle}>
                            We&apos;re thrilled to have you as a member of the Nirashray Foundation family! Your membership application has been received and is being reviewed.
                        </Text>

                        <Section style={detailsBoxStyle}>
                            <Text style={detailLabel}>Your Member ID</Text>
                            <Text style={{ ...detailValue, fontSize: "20px", color: "#1e40af" }}>{memberId}</Text>
                            <Hr style={dividerStyle} />
                            <Text style={detailLabel}>Membership Type</Text>
                            <Text style={detailValue}>{membershipType}</Text>
                            <Hr style={dividerStyle} />
                            <Text style={detailLabel}>Status</Text>
                            <Text style={{ ...detailValue, color: "#f59e0b" }}>Pending Approval</Text>
                        </Section>

                        <Text style={textStyle}>
                            <strong>What happens next?</strong>
                        </Text>
                        <Text style={textStyle}>
                            Our team will review your application and you&apos;ll receive a notification once approved. This usually takes 1-3 business days.
                        </Text>
                        <Text style={textStyle}>
                            In the meantime, you can log in to your dashboard to track your membership status.
                        </Text>

                        <Text style={footerTextStyle}>
                            Together we make a difference,<br />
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
const headerStyle = { ...srcEmailStyles.header, backgroundColor: "#1e3a8a" };
const titleStyle = srcEmailStyles.title;
const contentStyle = srcEmailStyles.content;
const greetingStyle = srcEmailStyles.greeting;
const textStyle = srcEmailStyles.text;
const detailsBoxStyle = srcEmailStyles.detailsBox;
const detailLabel = srcEmailStyles.detailLabel;
const detailValue = srcEmailStyles.detailValue;
const dividerStyle = srcEmailStyles.divider;
const footerTextStyle = srcEmailStyles.footerText;

export default WelcomeEmail;

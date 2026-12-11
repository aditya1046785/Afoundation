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

interface ApprovalEmailProps {
    name: string;
    memberId: string;
    approved: boolean;
    reason?: string;
}

export function MemberApprovalEmail({ name, memberId, approved, reason }: ApprovalEmailProps) {
    return (
        <Html>
            <Head />
            <Preview>{approved ? "Your membership has been approved!" : "Membership application update"}</Preview>
            <Body style={bodyStyle}>
                <Container style={containerStyle}>
                    <Section style={{
                        ...headerStyle,
                        backgroundColor: approved ? "#059669" : "#dc2626"
                    }}>
                        <Heading style={titleStyle}>
                            {approved ? "✅ Membership Approved!" : "❌ Application Update"}
                        </Heading>
                    </Section>

                    <Section style={contentStyle}>
                        <Text style={greetingStyle}>Dear {name},</Text>

                        {approved ? (
                            <>
                                <Text style={textStyle}>
                                    Great news! Your membership application for Nirashray Foundation has been <strong>approved</strong>.
                                </Text>
                                <Text style={textStyle}>
                                    Your Member ID is: <strong>{memberId}</strong>
                                </Text>
                                <Text style={textStyle}>
                                    You now have full access to your member dashboard where you can:
                                </Text>
                                <Text style={textStyle}>
                                    • View and download your certificates<br />
                                    • Access your digital ID card<br />
                                    • Track your donations<br />
                                    • Update your profile
                                </Text>
                            </>
                        ) : (
                            <>
                                <Text style={textStyle}>
                                    We regret to inform you that your membership application has not been approved at this time.
                                </Text>
                                {reason && (
                                    <Text style={{ ...textStyle, backgroundColor: "#fef2f2", padding: "12px", borderRadius: "8px" }}>
                                        <strong>Reason:</strong> {reason}
                                    </Text>
                                )}
                                <Text style={textStyle}>
                                    If you have any questions, please don&apos;t hesitate to contact us.
                                </Text>
                            </>
                        )}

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
const headerStyle = srcEmailStyles.header;
const titleStyle = srcEmailStyles.title;
const contentStyle = srcEmailStyles.content;
const greetingStyle = srcEmailStyles.greeting;
const textStyle = srcEmailStyles.text;
const footerTextStyle = srcEmailStyles.footerText;

export default MemberApprovalEmail;

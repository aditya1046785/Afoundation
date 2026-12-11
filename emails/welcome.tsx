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

import { rootEmailStyles } from "./emailStyles";

interface WelcomeEmailProps {
    name: string;
    memberId: string;
}

export default function WelcomeEmail({ name, memberId }: WelcomeEmailProps) {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    return (
        <Html>
            <Head />
            <Body style={bodyStyle}>
                <Container style={containerStyle}>
                    {/* Header */}
                    <Section style={headerStyle}>
                        <Heading style={orgNameStyle}>Nirashray Foundation</Heading>
                        <Text style={taglineStyle}>Empowering Lives, Building Hope</Text>
                    </Section>

                    {/* Body */}
                    <Section style={contentStyle}>
                        <Heading style={h2Style}>Welcome to our Family! 🎉</Heading>
                        <Text style={textStyle}>Dear {name},</Text>
                        <Text style={textStyle}>
                            We are thrilled to welcome you to the Nirashray Foundation community! Your
                            membership registration has been received successfully.
                        </Text>
                        <Text style={textStyle}>
                            <strong>Your Member ID:</strong> {memberId}
                        </Text>
                        <Text style={textStyle}>
                            Your membership is currently pending approval from our admin team. You will receive
                            another email once your membership has been approved. This usually takes 1-2 business
                            days.
                        </Text>
                        <Text style={textStyle}>
                            In the meanwhile, you can login to your dashboard to complete your profile.
                        </Text>

                        <Button href={`${appUrl}/login`} style={buttonStyle}>
                            Go to Dashboard
                        </Button>

                        <Hr style={hrStyle} />
                        <Text style={footerTextStyle}>
                            &quot;No one has ever become poor by giving.&quot; — Anne Frank
                        </Text>
                    </Section>

                    {/* Footer */}
                    <Section style={footerStyle}>
                        <Text style={footerSmallStyle}>
                            This email was sent by Nirashray Foundation. If you did not register, please ignore
                            this email.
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
const buttonStyle = rootEmailStyles.button;
const hrStyle = rootEmailStyles.hr;
const footerTextStyle = rootEmailStyles.quote;
const footerStyle = rootEmailStyles.footer;
const footerSmallStyle = rootEmailStyles.footerSmall;

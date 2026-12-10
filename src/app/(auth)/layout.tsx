import { InteriorMotion } from "@/components/public/InteriorMotion";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return <>{children}<InteriorMotion /></>;
}

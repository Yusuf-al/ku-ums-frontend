import PaymentSlips from "@/components/shared/settings/payment-slips";
import SettingsPage from "@/components/shared/settings/settings-page";

export default function Page() {
    return <SettingsPage extra={<PaymentSlips />} />;
}

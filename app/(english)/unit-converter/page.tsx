import { UnitConverterPage, unitMetadata } from "@/components/unit-converter-page";

export const metadata = unitMetadata("en");
export default function Page() { return <UnitConverterPage locale="en" />; }

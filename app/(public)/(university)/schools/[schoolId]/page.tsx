import SchoolProfile from "../../_components/school-profile";

export default async function Page({ params }: { params: Promise<{ schoolId: string }> }) {
    const { schoolId } = await params;

    return <SchoolProfile schoolId={schoolId} />;
}

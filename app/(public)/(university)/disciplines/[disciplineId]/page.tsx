import DisciplineProfile from "../../_components/discipline-profile";

export default async function Page({ params }: { params: Promise<{ disciplineId: string }> }) {
    const { disciplineId } = await params;

    return <DisciplineProfile disciplineId={disciplineId} />;
}

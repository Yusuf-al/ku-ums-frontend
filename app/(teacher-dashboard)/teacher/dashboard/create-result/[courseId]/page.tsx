import CreateResultView from "../../../_components/result/create-result-view";


interface PageProps {
    params: Promise<{ courseId: string }>;
}

export default async function CreateResultPage({ params }: PageProps) {
    const { courseId } = await params; // courseId = offeredCourseId

    return <CreateResultView offeredCourseId={courseId} />;
}

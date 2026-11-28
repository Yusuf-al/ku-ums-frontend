import ClassSchedulePage from "../../_components/class-schedule/class-schedule-page";


export default function Page() {
    return <div className="min-h-screen bg-gradient-to-b from-[#EEF5FA] via-[#F6F9FC] to-[#F6F9FC]">
        <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8 2xl:max-w-[1600px]">
            <ClassSchedulePage />
        </div>
    </div>
}
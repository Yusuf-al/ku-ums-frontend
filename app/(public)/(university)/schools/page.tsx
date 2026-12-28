import type { Metadata } from "next";

import SchoolList from "../_components/school-list";

export const metadata: Metadata = { title: "Schools and Disciplines | Khulna University" };

export default function Page() {
    return <SchoolList />;
}


"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    ArrowRight,
    BookOpen,
    Eye,
    EyeOff,
    GraduationCap,
    LockKeyhole,
    Microscope,
    Leaf,
    UserRound,
    UsersRound,
    Globe2,
    Library,
    Lightbulb,
    Sprout,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import CampusPanel from "./_components/campusPanel";
import LoginForm from "./_components/loginForm";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth.context";

export const KU_LOGO =
    "https://upload.wikimedia.org/wikipedia/en/1/13/Khulna_University_Logo.svg";

export const SLIDES = [
    {
        image:
            "https://ku.ac.bd/uploads/gallery/1727258198KJAH1.jpg",
        eyebrow: "Welcome to",
        title: "Khulna University",
        slogan: "A place of discovery, inspiration, and limitless possibilities.",
        icon: GraduationCap,
        factTitle: "A Journey of Knowledge",
        fact: "KU began its academic journey in 1991 with 4 disciplines and 80 students.",
        source: "https://ku.ac.bd/history",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753780596rsz_dji_20231114131625_0029_d.jpg",
        eyebrow: "Learning without limits",
        title: "Explore Your Potential",
        slogan: "Building knowledge. Shaping tomorrow.",
        icon: BookOpen,
        factTitle: "A Growing Academic Community",
        fact: "Khulna University offers academic programs across 8 schools and 29 disciplines.",
        source: "https://ku.ac.bd/history",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753780553rsz_dji_20231114131653_0030_d.jpg",
        eyebrow: "Research with purpose",
        title: "Discover. Research. Innovate.",
        slogan: "Turn curiosity into meaningful discoveries.",
        icon: Microscope,
        factTitle: "Research-Based Learning",
        fact: "Every undergraduate student undertakes an independent research-based dissertation.",
        source: "https://ku.ac.bd/history",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753781890rsz_1dsc_0021.jpg",
        eyebrow: "A vision for tomorrow",
        title: "Think Beyond Boundaries",
        slogan: "Creativity and knowledge for a better world.",
        icon: Lightbulb,
        factTitle: "A Knowledge-Based Society",
        fact: "KU's vision emphasizes scholarly enquiry and contributing to the global knowledge pool.",
        source: "https://ku.ac.bd/index.php/vision-mission",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753780423rsz_dsc_0749.jpg",
        eyebrow: "Connected to the world",
        title: "A Global Perspective",
        slogan: "Learn locally. Contribute globally.",
        icon: Globe2,
        factTitle: "Global Collaboration",
        fact: "KU promotes national and international academic collaboration and exchange.",
        source: "https://ku.ac.bd/index.php/vision-mission",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753780367rsz_1dsc_1984.jpg",
        eyebrow: "Excellence in education",
        title: "Learn to Lead",
        slogan: "Empowering minds through creativity and critical thinking.",
        icon: UsersRound,
        factTitle: "Transformative Education",
        fact: "KU's mission promotes creative learning, entrepreneurship, and intellectual curiosity.",
        source: "https://ku.ac.bd/index.php/vision-mission",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753779929rsz_2dsc_2367.jpg",
        eyebrow: "Knowledge for everyone",
        title: "Grow Through Learning",
        slogan: "A community united by knowledge and opportunity.",
        icon: Library,
        factTitle: "A Rich Learning Environment",
        fact: "The university's central library provides books, journals, and digital learning resources.",
        source: "https://ku.ac.bd/history",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753778917rsz_12rsz_dsc_7656.jpg",
        eyebrow: "Innovation in action",
        title: "Create What's Next",
        slogan: "Ideas today. Impact tomorrow.",
        icon: Lightbulb,
        factTitle: "Research and Innovation",
        fact: "KU promotes research that translates knowledge and innovation into societal impact.",
        source: "https://ku.ac.bd/index.php/vision-mission",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753778586rsz_dsc_6392.jpg",
        eyebrow: "Sustainability matters",
        title: "A Better Future",
        slogan: "Knowledge and action for a sustainable world.",
        icon: Sprout,
        factTitle: "Environment and Sustainability",
        fact: "KU highlights research on the Sundarbans, climate change adaptation, and sustainable development.",
        source: "https://ku.ac.bd/history",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753778428rsz_dsc_7826.jpg",
        eyebrow: "Your future starts here",
        title: "We Learn to Lead and Live",
        slogan: "Wisdom, creativity, and progress for society.",
        icon: GraduationCap,
        factTitle: "A Mission with Purpose",
        fact: "KU aims to develop aspiring leaders who contribute to the betterment of humanity.",
        source: "https://ku.ac.bd/index.php/vision-mission",
    },
    {
        image:
            "https://ku.ac.bd/uploads/sliders/1753778314rsz_dsc_8053.jpg",
        eyebrow: "Knowledge meets opportunity",
        title: "Shape Your Tomorrow",
        slogan: "Explore your potential. Make a difference.",
        icon: Leaf,
        factTitle: "Learning for Real-World Impact",
        fact: "KU's mission connects education, research, professional ethics, and social impact.",
        source: "https://ku.ac.bd/index.php/vision-mission",
    },
];

export const FEATURES = [
    { icon: GraduationCap, label: "Quality", second: "Education" },
    { icon: BookOpen, label: "Research &", second: "Innovation" },
    { icon: UsersRound, label: "Skilled", second: "Community" },
    { icon: Leaf, label: "Sustainable", second: "Future" },
];


export default function LoginPage() {

    const router = useRouter();
    const { user, isPending } = useAuth();


    useEffect(() => {

        let userRole
        if (!isPending && user) {

            if (user.role === 'SUPER_ADMIN') {
                userRole = "super-admin"
            } else {

                userRole = user.role
            }
            router.replace(`/${userRole.trim().toLowerCase()}/dashboard`);
        }
    }, [user, isPending, router]);

    if (isPending || user) {
        return null; // or a spinner
    }
    return (
        <main className="min-h-screen bg-white">
            <div className="flex min-h-screen flex-col lg:flex-row">
                <CampusPanel />
                <LoginForm />
            </div>
        </main>
    );
}

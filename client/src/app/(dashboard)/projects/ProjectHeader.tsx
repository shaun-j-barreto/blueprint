"use client";

import Header from "@/components/Header";
import { usePermissions } from "@/lib/permissions";
import {
    useDeleteProjectMutation,
    useGetProjectAccessQuery,
} from "@/state/api";
import {
    Clock,
    Filter,
    Grid3X3,
    List,
    PlusSquare,
    Share2,
    Table,
    Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import ModalNewProject from "./ModalNewProject";

type Props = {
    activeTab: string;
    setActiveTab: (tabName: string) => void;
    projectId: string;
};
const TAB_CONFIG = [
    { name: "Board", icon: <Grid3X3 className="h-5 w-5" /> },
    { name: "List", icon: <List className="h-5 w-5" /> },
    { name: "Timeline", icon: <Clock className="h-5 w-5" /> },
    { name: "Table", icon: <Table className="h-5 w-5" /> },
];
const ProjectHeader = ({ activeTab, setActiveTab, projectId }: Props) => {
    const [isModalNewProjectOpen, setIsModalNewProjectOpen] = useState(false);
    const [deleteProject, { isLoading: isDeletingProject }] =
        useDeleteProjectMutation();
    const permissions = usePermissions();
    const projectIdNumber = Number(projectId);
    const { data: access } = useGetProjectAccessQuery(projectIdNumber, {
        skip: !Number.isInteger(projectIdNumber) || projectIdNumber <= 0,
    });
    const canDeleteProject = permissions.canManageProject(access?.role);
    const router = useRouter();

    const handleDeleteProject = async () => {
        const id = Number(projectId);

        if (!Number.isInteger(id) || id <= 0) {
            window.alert("Invalid project identifier.");
            return;
        }

        if (
            !window.confirm(
                "Delete this board and all of its tasks? This cannot be undone.",
            )
        )
            return;

        try {
            await deleteProject(id).unwrap();
            router.push("/home");
        } catch {
            window.alert("Failed to delete the board. Please try again.");
        }
    };

    return (
        <div className="px-4 xl:px-6">
            <ModalNewProject
                isOpen={isModalNewProjectOpen}
                onClose={() => setIsModalNewProjectOpen(false)}
            />
            <div className="pt-6 pb-6 lg:pt-8 lg:pb-4">
                <Header
                    name="Product Blueprint"
                    buttonComponent={
                        <div className="flex items-center gap-2">
                            {canDeleteProject && (
                                <button
                                    type="button"
                                    onClick={handleDeleteProject}
                                    disabled={isDeletingProject}
                                    className="flex cursor-pointer items-center border border-red-600/40 px-2 py-2 text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-400/40 dark:text-red-400 dark:hover:bg-red-500/10"
                                >
                                    <Trash2 className="mr-2 h-5 w-5" /> Delete
                                </button>
                            )}
                            {permissions.canCreateProject && (
                                <button
                                    className="bp-btn bp-btn-primary h-9 px-3 text-xs"
                                    onClick={() =>
                                        setIsModalNewProjectOpen(true)
                                    }
                                >
                                    <PlusSquare className="mr-2 h-5 w-5" /> New
                                    Boards
                                </button>
                            )}
                        </div>
                    }
                />
            </div>
            {/* Tabs */}
            <div className="bprder-y border-brand-600 flex flex-wrap-reverse gap-2 pt-2 pb-[8px] md:items-center">
                <div className="flex flex-1 items-center gap-2 md:gap-4">
                    {TAB_CONFIG.map((tab) => (
                        <TabButton
                            key={tab.name}
                            name={tab.name}
                            icon={tab.icon}
                            activeTab={activeTab}
                            setActiveTab={setActiveTab}
                        />
                    ))}
                </div>
                <div className="flex items-center gap-2">
                    <button className="text-brand-800 hover:text-brand-600">
                        <Filter className="h-5 w-5" />
                    </button>
                    <button className="text-brand-800 hover:text-brand-600">
                        <Share2 className="h-5 w-5" />
                    </button>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search Task"
                            className="border-brand-600 border py-1 pr-4 pl-10 focus:outline-none"
                        />
                        <Grid3X3 className="text-brand-600 absolute top-2 left-3 h-4 w-4" />
                    </div>
                </div>
            </div>
        </div>
    );
};

type TabButtonProps = {
    name: string;
    icon: React.ReactNode;
    setActiveTab: (tabName: string) => void;
    activeTab: string;
};

const TabButton = ({ name, icon, setActiveTab, activeTab }: TabButtonProps) => {
    const isActive = activeTab === name;

    return (
        <button
            className={`text-brand-800 relative flex cursor-pointer items-center gap-2 px-1 py-2 after:absolute after:-bottom-[9px] after:left-0 after:h-[1px] after:w-full hover:text-indigo-500 sm:px-2 lg:px-4 ${
                isActive ? "text-indigo-500 after:bg-indigo-500" : ""
            }`}
            onClick={() => setActiveTab(name)}
        >
            {icon}
            {name}
        </button>
    );
};
export default ProjectHeader;

import { Project } from "@/state/api";
import { format } from "date-fns";
import { Briefcase, Calendar } from "lucide-react";
import React from "react";

type Props = {
    project: Project;
};

const ProjectCard = ({ project }: Props) => {
    const renderDate = (dateString?: string) => {
        if (!dateString) return "Not set";
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? "Not set" : format(date, "MMM dd, yyyy");
    };

    return (
        <div className="border-brand-500 bg-brand-200 hover:border-brand-900 flex h-full flex-col justify-between border p-6 transition-colors">
            <div>
                {/* Header: Icon & Title */}
                <div className="mb-4 flex items-center gap-3">
                    <div className="border-brand-600 bg-brand-400 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border text-indigo-600 dark:text-indigo-400">
                        <Briefcase className="h-5 w-5" />
                    </div>
                    <h3 className="text-brand-900 line-clamp-1 text-lg font-semibold tracking-tight">
                        {project.name}
                    </h3>
                </div>

                {/* Body: Description */}
                <p className="text-brand-800 mb-6 line-clamp-3 text-sm leading-relaxed">
                    {project.description || "No description provided."}
                </p>
            </div>

            {/* Footer: Timeline Metadata */}
            <div className="border-brand-500 mt-auto border-t pt-4">
                <div className="text-brand-700 flex flex-col items-start justify-between gap-2 text-xs sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2">
                        <Calendar className="text-brand-700 h-4 w-4 flex-shrink-0" />
                        <span className="text-brand-800 truncate">
                            <strong className="font-mono text-[10px] font-semibold tracking-[0.08em] uppercase">
                                Start:
                            </strong>{" "}
                            {renderDate(project.startDate)}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Calendar className="text-brand-700 h-4 w-4 flex-shrink-0" />
                        <span className="text-brand-800 truncate">
                            <strong className="font-mono text-[10px] font-semibold tracking-[0.08em] uppercase">
                                End:
                            </strong>{" "}
                            {renderDate(project.endDate)}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProjectCard;

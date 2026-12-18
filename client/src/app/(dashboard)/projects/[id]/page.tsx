"use client"

import { Suspense, useState } from 'react'
import ProjectHeader from '@/app/(dashboard)/projects/ProjectHeader';
import BoardView from '../BoardView';
import { useParams } from 'next/navigation';
import ListView from '../ListView';
import TimelineView from '../TimelineView';
import TableView from '../TableView';
import ModalNewTask from '@/components/ModalNewTask';
import TaskDeepLink from './TaskDeepLink';

// type Props = { params: { id: string } }

const Project = () => {
    const params = useParams();
    const id = typeof params?.id === "string" ? params.id : "";
    const [activeTab, setActiveTab] = useState("Board");
    const [isModalNewTaskOpen, setIsModalNewTaskOpen] = useState(false);

    return (
        <div>
            <ModalNewTask isOpen={isModalNewTaskOpen} onClose={() => setIsModalNewTaskOpen(false)} id={id} />
            <Suspense fallback={null}>
                <TaskDeepLink />
            </Suspense>
            <ProjectHeader activeTab={activeTab} setActiveTab={setActiveTab} projectId={id} />
            {activeTab === "Board" && (
                <BoardView id={id} setIsModalNewTaskOpen={setIsModalNewTaskOpen} />
            )}
            {activeTab === "List" && (
                <ListView id={id} setIsModalNewTaskOpen={setIsModalNewTaskOpen} />
            )}
            {activeTab === "Timeline" && (
                <TimelineView id={id} setIsModalNewTaskOpen={setIsModalNewTaskOpen} />
            )}
            {activeTab === "Table" && (
                <TableView id={id} setIsModalNewTaskOpen={setIsModalNewTaskOpen} />
            )}
        </div>
    )
}

export default Project
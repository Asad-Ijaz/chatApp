"use client";

import { useEffect, useState, ReactNode } from "react";
import Navbar from "./navBar";
import Sidebar from "./sideBar";
import { useAuth } from '../../../../lib/hooks/authHook';
import { useWindowResize } from '../../../../lib/hooks/helperHooks';

interface LayoutProps {
    children: ReactNode;
}

const ProtectedLayout = ({ children }: LayoutProps) => {
    const [isSidebarCompress, setIsSidebarCompress] = useState<boolean | null>(null);
    const { width } = useWindowResize();

    if (typeof window !== 'undefined' && window?.innerWidth >= 1280 && isSidebarCompress === null) {
        setIsSidebarCompress(true);
    }

    const toggleSidebar = () => {
        setIsSidebarCompress(!isSidebarCompress);
    };

    useEffect(() => {
        if (width <= 1280) {
            setIsSidebarCompress(false);
        } else {
            setIsSidebarCompress(true);
        }
    }, [width]);

    const { user } = useAuth();
    console.log(isSidebarCompress, "@TEST...");

    return (
        <>
            <div className="relative flex items-center w-full  border  ">
                <div className="max-w-[220px] self-stretch border-r">
                    <Sidebar
                        toggleSidebar={toggleSidebar}
                        isSidebarCompress={isSidebarCompress}
                    />
                </div>
                <div
                    onClick={toggleSidebar}
                    className={`bg-white z-[45] fixed h-full w-full ${!isSidebarCompress ? "hidden" : "md:hidden block left-0 top-0"
                        }`}
                />
                <div className="w-[calc(100%-420px)] flex flex-col flex-1 min-h-max h-max">
                    <Navbar
                        user={user}
                        toggleSidebar={toggleSidebar}
                        isSidebarCompress={isSidebarCompress}
                    />
                    <div className="min-h-[calc(100vh-96px)] sm:mx-5 mx-4 py-8 rounded-[20px] sm:my-5 my-4  border border-gray1/50">
                        {children}
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProtectedLayout;


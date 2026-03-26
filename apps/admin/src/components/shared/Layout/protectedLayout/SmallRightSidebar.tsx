"use client";

import { Newspaper, Bookmark, Star, Filter, Lightbulb } from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

interface SidebarLink {
    icon: React.ReactElement;
    name: string;
    slug: string;
    handleClick?: () => void;
}

const SmallRightSideBar = () => {
    const [isSidebarCompress, setIsSidebarCompress] = useState<boolean | null>(null);
    const [isOpen, setIsOpen] = useState<boolean>(false);

    console.log("first", isOpen);

    const handelClick = () => {
        setIsOpen(true);
    };

    const toggleSidebar = () => {
        setIsSidebarCompress(!isSidebarCompress);
    };

    const pathname = usePathname();
    console.log("Path...", pathname);

    const sideBarLinks: SidebarLink[] = [
        {
            icon: <Newspaper className="w-[25px] h-[25px]" />,
            name: "News Feed",
            slug: "/dashboard",
        },
        {
            icon: <Bookmark className="w-[25px] h-[20px]" />,
            name: "Saved News",
            slug: "#",
        },
        {
            icon: <Star className="w-[25px] h-[25px]" />,
            name: "Watchlist",
            slug: "#",
        },
        {
            icon: <Filter className="w-[25px] h-[25px]" />,
            name: "My Filters",
            slug: "#",
            handleClick: handelClick,
        },
        {
            icon: <Lightbulb className="w-[25px] h-[25px]" />,
            name: "InfoArb Catcher",
            slug: "#",
        },
    ];

    return (
        <div className="flex w-full justify-end relative">
            <div
                className={`${isSidebarCompress ? "w-[80px]" : "w-[100px]"
                    } flex bg-white flex-col ease-linear duration-500 px-2 justify-between min-h-screen items-center py-10`}
            >
                <div className="flex flex-col w-full items-center min-h-full justify-between gap-6">
                    <div className="flex flex-col justify-between w-full items-center gap-6">
                        <div id="div" className="flex rounded-full h-[40px] w-[40px]">
                            <img src="/Assets/Images/Ellipse 1.png" alt="profile" />
                        </div>
                        <div
                            onClick={() => toggleSidebar()}
                            id="toggleButton"
                            className="flex cursor-pointer h-[24px] w-[24px]"
                        >
                            <img src="/Assets/Images/menu-arrow.png" alt="menu" />
                        </div>

                        <div className="flex flex-col w-full items-center gap-6">
                            {sideBarLinks?.map((ls, index) => {
                                return (
                                    <div key={index}>
                                        <div className="flex w-full flex-col items-center gap-1 justify-center">
                                            <div
                                                onClick={ls?.handleClick ? handelClick : undefined}
                                                className="flex w-[24px] h-[24px]"
                                            >
                                                {ls.icon}
                                            </div>
                                            <div>
                                                {isSidebarCompress && (
                                                    <p
                                                        className={`${isOpen ? "text-blue-500" : "text-[#5C677D]"
                                                            } flex w-full text-center ma-auto text-[#5C677D] text-xs font-bold`}
                                                    >
                                                        {ls.name}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div onClick={handelClick} className="flex w-full justify-end">
                        <img src="/Assets/Images/Frame 4.png" alt="facebook" />
                    </div>
                </div>
            </div>

            {/* <div className="flex w-full bg-black absolute top-0">
                {isOpen && <FeedBack isOpen={isOpen} setIsOpen={setIsOpen} />}
            </div> */}
        </div>
    );
};

export default SmallRightSideBar;


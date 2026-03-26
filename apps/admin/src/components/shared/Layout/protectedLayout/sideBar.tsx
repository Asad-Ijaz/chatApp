"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Users,
  HelpCircle,
  Menu,
  BookOpen,
  FileBarChart,
  LogOut,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition } from "react";
import AuthController from "../../../../lib/controllers/authController";
import { useWindowResize } from "../../../../lib/hooks/helperHooks";

interface SidebarProps {
  isSidebarCompress: boolean | null;
  toggleSidebar: () => void;
}

interface SidebarLink {
  icon: React.ReactElement;
  name: string;
  slug: string;
  isComingSoon: boolean;
}

const Sidebar = ({ isSidebarCompress, toggleSidebar }: SidebarProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { width } = useWindowResize();
  console.log("Path...", pathname);

  const handleLogout = () => {
    AuthController.logout();
    startTransition(() => {
      router.push("/sign-in");
    });
  };

  const sideBarLinks: SidebarLink[] = [
    {
      icon: <Home className="w-5 h-5" />,
      name: "Dashboard",
      slug: "/",
      isComingSoon: false,
    },
    {
      icon: <Users className="w-5 h-5" />,
      name: "Users",
      slug: "/users",
      isComingSoon: false,
    },

    {
      icon: <BookOpen className="w-5 h-5" />,
      name: "Topics",
      slug: "/topics",
      isComingSoon: false,
    },
    {
      icon: <FileBarChart className="w-5 h-5" />,
      name: "Sessions",
      slug: "/sessions",
      isComingSoon: false,
    },
  ];

  return (
    <div className="sticky top-0 z-50 w-full min-h-screen bg-white h-max">
      <div className="sm:block hidden min-w-[80px] w-20 content-[' ']" />
      <div
        className={`z-50 overflow-hidden bg-white md:sticky fixed pb-5 !min-h-screen h-full !top-0 pt-5 md:pt-10 2xl:pt-[50px] !left-0 ${
          isSidebarCompress
            ? "md:w-[200px] w-56 2xl:pl-[50px] md:pl-10 pl-5 ease-linear duration-300"
            : "w-0 sm:w-20 md:pl-5 sm:pl-2 ease-linear duration-300"
        }`}
      >
        <div
          className={`flex items-center gap-3 justify-between sticky top-0 pr-5 ${
            !isSidebarCompress && "flex-col justify-center"
          }`}
        >
          <div className="flex items-center gap-[6px] sm:gap-3">
            <div className="flex mr-auto">
              <h3
                className={`${isSidebarCompress ? "text-xl" : "text-sm"} font-bold`}
              >
                Logo
              </h3>
            </div>
          </div>
          <div
            onClick={() => toggleSidebar()}
            className={` ${
              isSidebarCompress ? "rotate-0" : "rotate-180"
            } flex transition-all duration-300 cursor-pointer`}
            id="toggleButton"
          >
            <Menu className="w-5 h-5   transition-all bg-white text-black " />
          </div>
        </div>
        <div id="sidebar" className="flex flex-col gap-2 md:gap-3 mt-[50px]">
          {sideBarLinks?.map((ls, index) => {
            return (
              <Link
                href={ls?.slug}
                key={index}
                onClick={() => width <= 640 && toggleSidebar()}
                className={`flex min-w-max relative group cursor-pointer text-[#5C677D] hover:text-primary hover:bg-primary/10 items-center md:px-5 px-4 md:py-3 py-2 sm:rounded-l-xl gap-2 overflow-hidden ${
                  ls?.slug === pathname && "bg-blue-900 text-white"
                } `}
              >
                <div
                  className={`${
                    ls?.slug === pathname
                      ? "block "
                      : "hidden group-hover:block"
                  } content-[' '] w-2 h-full absolute bg-primary left-0 top-0`}
                />
                {ls?.icon}

                <div>
                  {isSidebarCompress && (
                    <div className="!font-bold">{ls?.name}</div>
                  )}
                  {ls?.isComingSoon && (
                    <h2 className="text-[10px] -mt-1">Coming soon</h2>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Logout Button at Bottom */}
        <div className="absolute bottom-5 left-0 w-full px-5">
          <button
            onClick={handleLogout}
            className={`flex min-w-max relative bg-red-50 group cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50 items-center md:px-5 px-4 md:py-3 py-2 rounded-l-xl gap-2 overflow-hidden w-full transition-colors ${
              isSidebarCompress ? "justify-start" : "justify-center"
            }`}
          >
            <LogOut className="w-5 h-5" />
            {isSidebarCompress && <span className="font-bold">Logout</span>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/ui/components/ui/dropdown-menu";
import {
  ChevronDown,
  User,
  ChevronLeft,
  Menu,
  LogOut,
  Settings,
} from "lucide-react";
import { useRouter } from "next/navigation";
import AuthController from "../../../../lib/controllers/authController";

interface User {
  [key: string]: any;
}

interface NavbarProps {
  isSidebarCompress: boolean | null;
  toggleSidebar: () => void;
  user?: User;
}

const Navbar = ({ isSidebarCompress, toggleSidebar, user }: NavbarProps) => {
  const router = useRouter();

  const handleLogout = () => {
    // Use AuthController to properly clear session and Redux
    AuthController.logout();
    router.push("/sign-in");
  };

  return (
    <nav className="sticky top-0 z-40 py-2 bg-white shadow-sm  ">
      <div className="container">
        <div className="flex pl-5 items-center justify-between gap-3 sm:justify-end sm:gap-5 md:items-center">
          <div className="sm:hidden 2xl:max-w-[100px] md:max-w-[80px] max-w-[70px] flex mr-auto">
            {/* <img src="/Assets/Logos/TectorialNewLogo.webp" alt="Logo" /> */}
            <h3 className={`text-base font-bold left-4`}>Logo</h3>
          </div>
          <div className="flex flex-col-reverse items-center gap-2 md:gap-5 md:flex-row">
            <div className="items-center hidden gap-2 md:flex">
              {/* Additional content can go here */}
            </div>
            <div className="flex items-center gap-[8px] md:gap-3 sm:pr-10 pr-5">
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 outline-none">
                  <div className="w-8 h-8 border md:h-[40px] md:w-[40px] rounded-full bg-gray1 flex items-center justify-center overflow-hidden">
                    {/* <img
                                            src="/Assets/Images/gear-icon.png"
                                            alt="Profile"
                                            className="w-full h-[60%] object-contain"
                                        /> */}
                    <User className="h-5 w-5 text-gray-500" />
                  </div>

                  <ChevronDown className="w-4 h-4 ml-2 text-gray-500 transition-transform duration-300 transform group-hover:rotate-180" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="py-2 flex flex-col gap-1 px-2 w-48 rounded-lg bg-white shadow-lg border">
                  <DropdownMenuItem className="flex items-center gap-2 cursor-pointer px-3 py-2 hover:bg-accent rounded-md">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleLogout}
                    className="flex items-center gap-2 cursor-pointer px-3 py-2 hover:bg-red-50 hover:text-red-600 rounded-md"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <div
                onClick={() => toggleSidebar()}
                className={`max-w-8 sm:hidden ${
                  isSidebarCompress ? "rotate-0" : "rotate-180"
                } flex transition-all duration-300 cursor-pointer`}
                id="toggleButton"
              >
                <Menu className="w-6 h-6 text-gray-700" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

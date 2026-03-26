import { usePathname } from "next/navigation";
import { Home, Users, BookOpen } from "lucide-react";
import { MLPExamsIcon, MLPFlashCardIcon } from "../icons";
const adminDashboardLinks = () => {
  const pathname = usePathname();
  const adminSideBarLinks: any[] = [
    {
      icon: (
        <Home
          className={`w-5 h-5 ${pathname === "/" ? "text-[#FEB5DF]" : "text-white"}`}
        />
      ),
      name: "Dashboard",
      slug: "/",
      isComingSoon: false,
    },
    {
      icon: (
        <Users
          className={`w-5 h-5 ${pathname.startsWith("/users") ? "text-[#FEB5DF]" : "text-white"}`}
        />
      ),
      name: "Users",
      slug: "/users",
      isComingSoon: false,
    },

    {
      icon: (
        <MLPFlashCardIcon
        color={pathname.startsWith("/flashcards") ? "#FEB5DF" : "#ffffff"}
        />
      ),
      name: "Flashcards",
      slug: "/flashcards",
      isComingSoon: false,
    },
    {
      icon: (
        <BookOpen
          className={`w-5 h-5 ${pathname.startsWith("/mcq-topics") ? "#FEB5DF" : "#ffffff"}`}
        />
      ),
      name: "MCQs",
      slug: "/mcq-topics",
      isComingSoon: false,
    },
   {
         icon: (
           <MLPExamsIcon
             color={pathname.startsWith("/blogs") ? "#FEB5DF" : "#ffffff"}
           />
         ),
         name: "Blogs",
         slug: "/blogs",
         isComingSoon: false,
       },
    // {
    //   icon: (
    //     <HelpCircle
    //       className={`w-5 h-5 ${pathname === "/questions" ? "text-[#FEB5DF]" : "text-white"}`}
    //     />
    //   ),
    //   name: "Questions",
    //   slug: "/questions",
    //   isComingSoon: false,
    // },
  ];
  return adminSideBarLinks;
};

export { adminDashboardLinks };

import type { Metadata } from "next";
import "./globals.css";
import NextTopLoader from "nextjs-toploader";
import { ReduxProvider } from "../src/components/providers/ReduxProvider";
import LayoutWrapper from "../src/components/layout/LayoutWrapper";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import localFont from "next/font/local";

const acorn = localFont({
  src: [
    {
      path: "./fonts/acorn/Acorn-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/acorn/Acorn-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/acorn/Acorn-SemiBold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/acorn/Acorn-Bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-acorn", // for Tailwind integration
});

const ttCommons = localFont({
  src: [
    {
      path: "./fonts/ttCommons/TT Commons Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/ttCommons/TT Commons Medium.otf",
      weight: "500",
      style: "normal",
    },

    {
      path: "./fonts/ttCommons/TT Commons Bold.otf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-ttCommons", // for Tailwind integration
});

export const metadata: Metadata = {
  title: "Chat App",
  description: "Admin dashboard for oncology application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${acorn.variable} ${ttCommons.variable}`}>
        <NextTopLoader
          color="#0080FF"
          initialPosition={0.08}
          crawlSpeed={200}
          height={5}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #0080FF,0 0 5px #0080FF"
          zIndex={9999}
        />
        <ReduxProvider>
          <LayoutWrapper>{children}</LayoutWrapper>
        </ReduxProvider>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </body>
    </html>
  );
}

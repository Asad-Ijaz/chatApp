import type { Metadata } from "next";
import localFont from "next/font/local";

import "react-toastify/dist/ReactToastify.css";
import "./globals.css";
import "@repo/ui/styles.css";

import Layout from "../src/components/layout";
import GoogleAnalyticsComponent from "../src/components/shared/googleAnalytics";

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
  title: "The Oncology Resident | Evidence-Based FRCR Exam Preparation.",
  description:
    "An evidence-based learning platform for Clinical and Radiation Oncology residents. Practice exam-style questions and pass FRCR exams with confidence.",
  verification: {
    google: "4oi3oUFsU6S0ZnPeQb127QxlUVOHAmNA5aXSQABfj1w",
  },
  alternates: {
    canonical: "https://www.theoncologyresident.com/",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${acorn.variable} ${ttCommons.variable}`}>
        <GoogleAnalyticsComponent />
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}

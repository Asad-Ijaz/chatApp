"use client";

import React, { useState } from "react";
import { Typography } from "@repo/ui/components/shared/typography";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/components/ui/accordion";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { faqQuestions, faqAnswers } from "../../data/faqData";

const FAQ = () => {
  const [openItem, setOpenItem] = useState<string | null>("item-0");

  return (
    <div className="container">
      <div className="flex flex-col gap-3 lg:mb-[60px] md:mb-[30px] mb-20">
        <Typography
          variant="TSemibold40"
          className="text-black text-center font-acorn"
        >
          Frequently Asked Questions
        </Typography>
        {/* <Typography
          variant="TRegular24"
          className="text-grey text-center font-ttCommons"
        >
          Apparently for AI to crawl your website you need to have a new FAQs.
        </Typography> */}
      </div>
      <Accordion
        type="single"
        collapsible
        className="w-full"
        onValueChange={setOpenItem}
      >
        {faqQuestions.map((question, index) => (
          <AccordionItem
            key={index}
            value={`item-${index}`}
            className={cn(
              "border-none rounded-[16px] mb-4 overflow-hidden data-[state=open]:bg-white data-[state=closed]:bg-[#EEE7DA] group"
            )}
          >
            <AccordionTrigger className="hover:no-underline py-6 md:px-6 px-4 bg-[#EEE7DA] rounded-[16px] hover:bg-white transition-all duration-300 [&[data-state=open]]:bg-white [&[data-state=open]]:rounded-b-none [&>svg]:hidden relative">
              <Typography
                variant="TRegular20"
                className="text-black font-ttCommons flex-1 text-left"
              >
                Q: {question}
              </Typography>
              <div className="bg-[#FBF4E6] rounded-full w-8 h-8 flex items-center justify-center">
                <ChevronRight
                  className={cn(
                    "h-5 w-5 shrink-0 transition-transform duration-200",
                    "group-data-[state=open]:rotate-90"
                  )}
                />
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-6 pt-0 rounded-b-[16px]">
              <Typography
                variant="TRegular16"
                className="text-black font-ttCommons"
              >
                A: {faqAnswers[index]}
              </Typography>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
};

export default FAQ;

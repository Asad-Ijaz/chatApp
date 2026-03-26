"use client";

import React, { useEffect } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/autoplay";
import { Pagination, Autoplay } from "swiper/modules";
import { Typography } from "@/components/shared/typography";

interface Testimonial {
  id: number;
  quote: string;
  author: string;
  location: string;
  role: string;
}

const testimonialsData: Testimonial[] = [
  {
    id: 1,
    quote:
      "The standout feature is the mock exams — they genuinely replicate the real exam experience. Combined with structured, intuitive learning, it's an extremely cost-effective way to prepare.",
    author: "M.K",
    location: "London",
    role: "Clinical Oncology Registrar",
  },
  {
    id: 2,
    quote:
      "The Oncology Resident is incredibly time-saving and user-friendly interface, with structured learning that actually works. It's very cost-effective, and the mock exams — which no other platform offers — genuinely emulate the real FRCR exam.",
    author: "R.H",
    location: "London",
    role: "Clinical Oncology Registrar",
  },
  {
    id: 3,
    quote:
      "I purchased a subscription after hearing about this platform from colleagues preparing for the FRCR Part 2A exams. I was genuinely blown away by the high-yield content and the structured, intuitive learning approach. It saves an enormous amount of time and really focuses on what matters for the exam. I only wish I had discovered it sooner.",
    author: "S.M.",
    location: "London",
    role: "Clinical Oncology Registrar",
  },
  {
    id: 4,
    quote:
      "Compared with other courses, I really value that this platform is available around the clock and allows me to study when it suits me best. The interface is intuitive and easy to use, and the mock exams — which you simply can't find anywhere else — are outstanding.",
    author: "A.C.",
    location: "India",
    role: "MD Radiation Oncology",
  },
  {
    id: 5,
    quote: `I cannot express enough gratitude for what this platform has done for me. When I faced what were genuinely the hardest exams of my academic journey, this platform was there every step of the way — and I passed.
The sheer variety of questions and detailed answers gave me the depth and confidence I needed not just to get through the exam, but to truly master the material. I didn't just scrape by — I excelled.
To everyone behind this platform: your hard work and dedication made a real difference`,
    author: "Dr. Soha",
    location: "Egypt",
    role: "Radiation Oncology",
  },
  {
    id:6,
    quote:`Revising for part 2a is mainly tricky as, aside from the 25 RCR questions there has not historically been any form of question bank that can be accessed. The Oncology Resident allowed me to assess and improve my knowledge as well as identifying weak points that allowed me to pass the FRCR 2a with a large margin. What a fantastic resource.`,
    author:"Dr. Joe Lemberger",
    location:"East Midlands",
    role:"ST6 trainee"
  }
];

const Testimonial = () => {
  // Inject custom styles for testimonials swiper
  useEffect(() => {
    const styleId = "testimonials-swiper-styles";
    let style = document.getElementById(styleId) as HTMLStyleElement;

    if (!style) {
      style = document.createElement("style");
      style.id = styleId;
      document.head.appendChild(style);
    }

    style.textContent = `
      .testimonialsSwiper .swiper-wrapper {
        display: flex !important;
        align-items: stretch !important;
        height: auto !important;
      }

      .testimonialsSwiper .swiper-slide {
        height: auto !important;
        display: flex !important;
        align-items: stretch !important;
      }

      .testimonialsSwiper .swiper-slide > div {
        width: 100% !important;
        display: flex !important;
        flex-direction: column !important;
      }

      .testimonialsSwiper .swiper-pagination {
        position: relative;
        margin-top: 2rem;
        bottom: 0;
      }

      .testimonialsSwiper .swiper-pagination-bullet {
        width: 12px;
        height: 12px;
        background-color: #8D8D8B;
        opacity: 0.5;
        transition: all 0.3s ease;
      }

      .testimonialsSwiper .swiper-pagination-bullet-active {
        background-color: #FEB5DF;
        opacity: 1;
        width: 24px;
        border-radius: 6px;
      }

      .testimonialsSwiper .swiper-pagination-dynamic .swiper-pagination-bullet {
        transform: scale(1);
      }

      .testimonialsSwiper .swiper-pagination-dynamic .swiper-pagination-bullet-active {
        transform: scale(1.2);
      }
    `;

    return () => {
      const styleToRemove = document.getElementById(styleId);
      if (styleToRemove) {
        styleToRemove.remove();
      }
    };
  }, []);

  return (
    <div className="w-full   bg-background">
      <div className="container">
        <div className="flex flex-col gap-3 lg:mb-12 md:mb-8 mb-6 md:max-w-full max-w-[294px] mx-auto">
          <Typography
            variant="TSemibold40"
            className="text-black text-center font-acorn 2xl:text-[40px] md:text-2xl sm:text-xl text-lg"
          >
            What Our Residents Say
          </Typography>
          <Typography
            variant="TRegular24"
            className="text-grey text-center font-ttCommons leading-[24px] 2xl:text-2xl md:text-lg sm:text-base text-sm"
          >
            Real feedback from Clinical Oncology Trainees
          </Typography>
        </div>

        <div className="w-full 2xl:px-8 px-4">
          <Swiper
            pagination={{
              clickable: true,
              dynamicBullets: true,
            }}
            modules={[Pagination, Autoplay]}
            className="testimonialsSwiper"
            grabCursor={true}
            loop={true}
            autoplay={{
              delay: 2000,
              disableOnInteraction: false,
              pauseOnMouseEnter: false,
            }}
            slidesPerView={1}
            spaceBetween={24}
            breakpoints={{
              0: {
                slidesPerView: 1,
                spaceBetween: 16,
              },
              640: {
                slidesPerView: 1.2,
                spaceBetween: 20,
              },
              768: {
                slidesPerView: 2,
                spaceBetween: 24,
              },
              1024: {
                slidesPerView: 2.5,
                spaceBetween: 24,
              },
              1280: {
                slidesPerView: 3,
                spaceBetween: 24,
              },
              1536: {
                slidesPerView: 3,
                spaceBetween: 32,
              },
            }}
          >
            {testimonialsData.map((testimonial) => (
              <SwiperSlide key={testimonial.id} className="h-auto ">
                <div className="h-full bg-white rounded-[24px] p-6 2xl:p-8 flex flex-col gap-4 2xl:gap-6 shadow-sm border border-primary/10 hover:shadow-md transition-shadow duration-300">
                  {/* Quote Icon */}
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 h-8 2xl:w-10 2xl:h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        className="2xl:w-5 2xl:h-5"
                      >
                        <path
                          d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"
                          fill="#FEB5DF"
                        />
                        <path
                          d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"
                          fill="#FEB5DF"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Quote Text */}
                  <Typography
                    variant="TRegular16"
                    className="text-blackText font-arial leading-relaxed flex-grow 2xl:text-lg md:text-base text-sm"
                  >
                    "{testimonial.quote}"
                  </Typography>

                  {/* Author Info */}
                  <div className="flex flex-col gap-1 pt-2 border-t border-primary/20">
                    <Typography
                      variant="TSemibold16"
                      className="text-black font-acorn 2xl:text-lg md:text-base text-sm"
                    >
                      {testimonial.author}
                    </Typography>
                    <Typography
                      variant="TRegular14"
                      className="text-darkGrey font-arial 2xl:text-base md:text-sm text-xs"
                    >
                      {testimonial.location} | {testimonial.role}
                    </Typography>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
};

export default Testimonial;

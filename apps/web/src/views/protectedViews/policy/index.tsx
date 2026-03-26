import { Typography } from "@/components/shared/typography";
import { Navbar } from "../../../components/layout/navbar";
import Link from "next/link";
import Footer from "../../../components/layout/footer";

const breadCrumbOptions = [
  {
    label: "Dashboard",
    href: "/",
  },
  {
    label: "Ongoing Tests",
    href: "/ongoing-tests",
  },
];
export default function PolicyView() {
  return (
    <>
      <Navbar />
      <div className="bg-[#FBF4E6] min-h-screen">
        <div className="container mx-auto 2xl:px-[50px] px-[30px] py-8">
          <Typography
            variant="TRegular20"
            className="text-[#616161] mb-8 flex items-center gap-2"
          >
            <Link href="/" className="hover:text-black transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/policy" className="hover:text-black transition-colors">
              Policy
            </Link>
            <span>/</span>
            <span className="text-black">Refund Policy</span>
          </Typography>

          <div className="mb-12">
            <Typography
              variant="TSemibold40"
              className="text-[#111111] mb-4 font-acorn !font-bold"
            >
              Policy
            </Typography>
            <Typography variant="TRegular14" className="text-[#616161] mb-6">
              <span className="!font-medium !text-[#111111]">Updated on:</span>{" "}
              September 13, 2023
            </Typography>
            <div className="flex flex-col gap-4">
              <Typography
                variant="TRegular20"
                className="text-[#111111] !text-lg !font-medium"
              >
                The information given in this lecture is for education purposes
                only. The information is not to be used directly for patient
                care. The Oncology Resident is not responsible for errors of
                application of information on the platform. We aim to provide
                references and resources and encourage reading around the topic.
                Practice changes and the exams lag a change in practice. We
                endeavour to continuously update the platform regularly.
              </Typography>
              <Typography
                variant="TRegular20"
                className="text-[#111111] !text-lg !font-medium"
              >
                Application of the information in any particular situation
                remains the professional responsibility of the practitioner.
              </Typography>
              <Typography
                variant="TRegular20"
                className="text-[#111111] !text-lg !font-medium"
              >
                We reserve the right to change the subscription rates at our
                discretion. Therefore, purchasing a subscription at a certain
                rate does not guarantee the same rate will be available at a
                later date.
              </Typography>
            </div>
          </div>

          <div>
            <Typography
              variant="TSemibold24"
              className="text-[#111111] mb-6 font-acorn"
            >
              Refund Policy
            </Typography>
            <div className="flex flex-col gap-4">
              <Typography
                variant="TRegular20"
                className="text-[#111111] !text-lg !font-medium"
              >
                We hope you find our educational platform valuable in supporting
                your learning journey. All purchases made on this platform are
                non-refundable. Once access has been granted to our digital
                content (including courses, question banks, flashcards, or other
                study materials), we are unable to offer refunds, exchanges, or
                cancellations.
              </Typography>
              <Typography
                variant="TRegular20"
                className="text-[#111111] !text-lg !font-medium"
              >
                We encourage users to review available previews or course
                descriptions before purchasing to ensure the product meets their
                learning needs.
              </Typography>
              <Typography
                variant="TRegular20"
                className="text-[#111111] !text-lg !font-medium"
              >
                Your feedback is important to us — we continuously strive to
                improve our platform and content. If you have comments or
                suggestions, please contact us, so we can make your experience
                even better.
              </Typography>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-[#FBF4E6] w-full">
        <Footer />
      </div>
    </>
  );
}

import React from "react";
import {
  MLPAnalCancerIcon,
  MLPAnalIcon,
  MLPBrainTumour,
  MLPBreastIcon,
  MLPImageBasedIcon,
  MLPCNSTumour,
  MLPColorectelIcon,
  MLPCupIcon,
  MLPExamsIcon,
  MLPFlashCardIcon,
  MLPGynaeCologyTumour,
  MLPGynaeNeuroendocrineIcon,
  MLPHeadNectTumour,
  MLPLowerGiIcon,
  MLPLungsIcon,
  MLPMsccIcon,
  MLPNeuroendocrineIcon,
  MLPNeurologycIcon,
  MLPPaediatricsIcon,
  MLPPalliativeIcon,
  MLPProstateIcon,
  MLPRespiratoryIcon,
  MLPSarcomaIcon,
  MLPSkinTumour,
  MLPSorafenibToxicityIcon,
  MLPThyroidIcon,
  MLPUpperGiIcon,
  MLPUrologyTumour,
  MLPHaematologyIcon,
  MLPIsMiscellaneousIcon,
  MLPCervixIcon,
  MLPGeneticsIcon,
  MLPHypopharynxIcon,
  MLPNasopharynxIcon,
  MLPOroPharynxIcon,
  MLPNonMelanomaIcon,
  MLPQuantecIcon,
  MLPVginaIcon,
  MLPOralCavityIcon,
  MLPVulvaIcon,
  MLPLarynxIcon,
  MLPPNSIcon,
  MLPMesotheliomaIcon,
  MLPThymomaIcon,
  MLPKidneyIcon,
  MLPPenileIcon,
  MLPTestisIcon,
  MLPBladderIcon,
  MLPHodgkinsLymIcon,
  MLPNonHodgkinsIcon,
  MLPMelanomaIcon,
  MLPIndolentLymphIcon,
  MLPPlasmacytomaIcon,
} from "./icons";
import { BookOpen } from "lucide-react";

export interface DiseaseIconResult {
  icon: React.ReactElement;
  color: string;
}

interface GetDiseaseIconOptions {
  diseaseName?: string;
  isFlashcardTopic?: boolean;
  iconClassName?: string;
}

/**
 * Utility function to get disease icon and color based on disease name
 * @param options - Configuration options
 * @returns Object containing icon element and color string
 */
export const getDiseaseIcon = (
  options: GetDiseaseIconOptions = {}
): DiseaseIconResult => {
  const {
    diseaseName,
    isFlashcardTopic = false,
    iconClassName = "2xl:size-10 size-6",
  } = options;

  // Normalize the disease name
  const normalizedName = diseaseName?.trim().replace(/\s+/g, " ").toLowerCase() || "";

  switch (normalizedName) {
    case "brain tumor":
      return {
        icon: <MLPBrainTumour className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "urology":
      return {
        icon: <MLPUrologyTumour className={iconClassName} />,
        color: "#F5D867",
      };

    case "gynaecology":
      return {
        icon: <MLPGynaeCologyTumour className={iconClassName} />,
        color: "#C5D786",
      };

    case "lung cancer":
      return {
        icon: <MLPLungsIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "head and neck":
      return {
        icon: <MLPHeadNectTumour className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "skin":
      return {
        icon: <MLPSkinTumour className={iconClassName} />,
        color: "#C5D786",
      };

    case "cns":
      return {
        icon: <MLPCNSTumour className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "lower gi":
      return {
        icon: <MLPLowerGiIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "upper gi":
      return {
        icon: <MLPUpperGiIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "breast":
      return {
        icon: <MLPBreastIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "respiratory":
      return {
        icon: <MLPRespiratoryIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "anal":
      return {
        icon: <MLPAnalIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "mscc":
      return {
        icon: <MLPMsccIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "neuroendocrine":
      return {
        icon: <MLPNeuroendocrineIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "palliative":
      return {
        icon: <MLPPalliativeIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "sorafenib toxicity":
      return {
        icon: <MLPSorafenibToxicityIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "neurology":
      return {
        icon: <MLPNeurologycIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "colorectal":
      return {
        icon: <MLPColorectelIcon className={iconClassName} />,
        color: "#F5D867",
      };

    case "gynae neuroendocrine":
      return {
        icon: <MLPGynaeNeuroendocrineIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "anal cancer":
      return {
        icon: <MLPAnalCancerIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "prostate":
      return {
        icon: <MLPProstateIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "cup":
      return {
        icon: <MLPCupIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "sarcoma":
      return {
        icon: <MLPSarcomaIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "paediatrics":
      return {
        icon: <MLPPaediatricsIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "thyroid":
      return {
        icon: <MLPThyroidIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "image-based":
      return {
        icon: <MLPImageBasedIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "haematology":
      return {
        icon: <MLPHaematologyIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "miscellaneous":
      return {
        icon: <MLPIsMiscellaneousIcon className={iconClassName} />,
        color: "#F5D867",
      };

    case "cervix":
      return {
        icon: <MLPCervixIcon className={iconClassName} />,
        color: "#F5D867",
      };

    case "genetics":
      return {
        icon: <MLPGeneticsIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "hypopharynx":
      return {
        icon: <MLPHypopharynxIcon className={iconClassName} />,
        color: "#F5D867",
      };

    case "nasopharynx":
      return {
        icon: <MLPNasopharynxIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "oropharynx":
      return {
        icon: <MLPOroPharynxIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "non-melanoma":
      return {
        icon: <MLPNonMelanomaIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "plasmocytoma/multiple myeloma":
    case "plasmocytoma/multiple myeloma ":
      return {
        icon: <MLPPlasmacytomaIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "indolent lymphomas":
      return {
        icon: <MLPIndolentLymphIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "melanoma":
      return {
        icon: <MLPMelanomaIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "non-hodgkins lymphoma":
      return {
        icon: <MLPNonHodgkinsIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "hodgkins lymphoma":
      return {
        icon: <MLPHodgkinsLymIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "bladder":
      return {
        icon: <MLPBladderIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "testis":
      return {
        icon: <MLPTestisIcon className={iconClassName} />,
        color: "#F5D867",
      };

    case "penile":
      return {
        icon: <MLPPenileIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "kidney":
      return {
        icon: <MLPKidneyIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "thymoma":
      return {
        icon: <MLPThymomaIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "mesothelioma":
      return {
        icon: <MLPMesotheliomaIcon className={iconClassName} />,
        color: "#FFBEBE",
      };

    case "pns/saliva/nasal cavity":
    case "pns/saliva/nasal cavity ":
      return {
        icon: <MLPPNSIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    case "larynx":
      return {
        icon: <MLPLarynxIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "vulva":
      return {
        icon: <MLPVulvaIcon className={iconClassName} />,
        color: "#C5D786",
      };

    case "oral cavity":
      return {
        icon: <MLPOralCavityIcon className={iconClassName} />,
        color: "#F5D867",
      };

    case "vagina":
      return {
        icon: <MLPVginaIcon className={iconClassName} />,
        color: "#B7CBEA",
      };

    case "quantec":
      return {
        icon: <MLPQuantecIcon className={iconClassName} />,
        color: "#FEB5DF",
      };

    default:
      return {
        icon: isFlashcardTopic ? (
          <MLPFlashCardIcon color="#000" className={iconClassName} />
        ) : (
          <BookOpen className={iconClassName} />
        ),
        color: "#FEB5DF",
      };
  }
};


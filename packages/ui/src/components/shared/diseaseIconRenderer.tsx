import React from "react";
import {
  MLPAnalCancerIcon,
  MLPAnalIcon,
  MLPBladderIcon,
  MLPBrainTumour,
  MLPBreastIcon,
  MLPCervixIcon,
  MLPCNSTumour,
  MLPColorectelIcon,
  MLPCupIcon,
  MLPFlashCardIcon,
  MLPGeneticsIcon,
  MLPGynaeCologyTumour,
  MLPGynaeNeuroendocrineIcon,
  MLPHaematologyIcon,
  MLPHeadNectTumour,
  MLPHodgkinsLymIcon,
  MLPHypopharynxIcon,
  MLPImageBasedIcon,
  MLPIndolentLymphIcon,
  MLPIsMiscellaneousIcon,
  MLPKidneyIcon,
  MLPLarynxIcon,
  MLPLowerGiIcon,
  MLPLungsIcon,
  MLPMelanomaIcon,
  MLPMesotheliomaIcon,
  MLPMsccIcon,
  MLPNasopharynxIcon,
  MLPNeuroendocrineIcon,
  MLPNeurologycIcon,
  MLPNonHodgkinsIcon,
  MLPNonMelanomaIcon,
  MLPOralCavityIcon,
  MLPOroPharynxIcon,
  MLPPaediatricsIcon,
  MLPPalliativeIcon,
  MLPPenileIcon,
  MLPPlasmacytomaIcon,
  MLPPNSIcon,
  MLPProstateIcon,
  MLPQuantecIcon,
  MLPRespiratoryIcon,
  MLPSarcomaIcon,
  MLPSkinTumour,
  MLPSorafenibToxicityIcon,
  MLPTestisIcon,
  MLPThymomaIcon,
  MLPThyroidIcon,
  MLPUpperGiIcon,
  MLPUrologyTumour,
  MLPVginaIcon,
  MLPVulvaIcon,
} from "./icons";
import { BookOpen } from "lucide-react";

export interface DiseaseIconResult {
  icon: React.ReactNode;
  color: string;
}

export interface DiseaseIconRendererOptions {
  iconSize?: string;
  isFlashcardTopic?: boolean;
}

type DiseaseIconConfig = {
  IconComponent: React.ComponentType<{ className?: string; color?: string }>;
  color: string;
};

// Disease icon mapping - easier to maintain and extend
const DISEASE_ICON_MAP: Record<string, DiseaseIconConfig> = {
  "brain tumor": {
    IconComponent: MLPBrainTumour,
    color: "#B7CBEA",
  },
  urology: {
    IconComponent: MLPUrologyTumour,
    color: "#F5D867",
  },
  gynaecology: {
    IconComponent: MLPGynaeCologyTumour,
    color: "#C5D786",
  },
  "lung cancer": {
    IconComponent: MLPLungsIcon,
    color: "#FEB5DF",
  },
  "head and neck": {
    IconComponent: MLPHeadNectTumour,
    color: "#FFBEBE",
  },
  skin: {
    IconComponent: MLPSkinTumour,
    color: "#C5D786",
  },
  cns: {
    IconComponent: MLPCNSTumour,
    color: "#FEB5DF",
  },
  "lower gi": {
    IconComponent: MLPLowerGiIcon,
    color: "#FFBEBE",
  },
  "upper gi": {
    IconComponent: MLPUpperGiIcon,
    color: "#B7CBEA",
  },
  breast: {
    IconComponent: MLPBreastIcon,
    color: "#C5D786",
  },
  respiratory: {
    IconComponent: MLPRespiratoryIcon,
    color: "#C5D786",
  },
  anal: {
    IconComponent: MLPAnalIcon,
    color: "#B7CBEA",
  },
  mscc: {
    IconComponent: MLPMsccIcon,
    color: "#FEB5DF",
  },
  neuroendocrine: {
    IconComponent: MLPNeuroendocrineIcon,
    color: "#C5D786",
  },
  palliative: {
    IconComponent: MLPPalliativeIcon,
    color: "#B7CBEA",
  },
  "sorafenib toxicity": {
    IconComponent: MLPSorafenibToxicityIcon,
    color: "#FFBEBE",
  },
  neurology: {
    IconComponent: MLPNeurologycIcon,
    color: "#B7CBEA",
  },
  colorectal: {
    IconComponent: MLPColorectelIcon,
    color: "#F5D867",
  },
  "gynae neuroendocrine": {
    IconComponent: MLPGynaeNeuroendocrineIcon,
    color: "#C5D786",
  },
  "anal cancer": {
    IconComponent: MLPAnalCancerIcon,
    color: "#FFBEBE",
  },
  prostate: {
    IconComponent: MLPProstateIcon,
    color: "#FEB5DF",
  },
  cup: {
    IconComponent: MLPCupIcon,
    color: "#FFBEBE",
  },
  sarcoma: {
    IconComponent: MLPSarcomaIcon,
    color: "#FEB5DF",
  },
  paediatrics: {
    IconComponent: MLPPaediatricsIcon,
    color: "#FEB5DF",
  },
  thyroid: {
    IconComponent: MLPThyroidIcon,
    color: "#B7CBEA",
  },
  "image-based": {
    IconComponent: MLPImageBasedIcon,
    color: "#FFBEBE",
  },
  haematology: {
    IconComponent: MLPHaematologyIcon,
    color: "#C5D786",
  },
  miscellaneous: {
    IconComponent: MLPIsMiscellaneousIcon,
    color: "#F5D867",
  },
  cervix: {
    IconComponent: MLPCervixIcon,
    color: "#F5D867",
  },
  genetics: {
    IconComponent: MLPGeneticsIcon,
    color: "#B7CBEA",
  },
  hypopharynx: {
    IconComponent: MLPHypopharynxIcon,
    color: "#F5D867",
  },
  nasopharynx: {
    IconComponent: MLPNasopharynxIcon,
    color: "#B7CBEA",
  },
  oropharynx: {
    IconComponent: MLPOroPharynxIcon,
    color: "#FFBEBE",
  },
  "non-melanoma": {
    IconComponent: MLPNonMelanomaIcon,
    color: "#FFBEBE",
  },
  "plasmocytoma/multiple myeloma": {
    IconComponent: MLPPlasmacytomaIcon,
    color: "#C5D786",
  },
  "plasmocytoma/multiple myeloma ": {
    IconComponent: MLPPlasmacytomaIcon,
    color: "#C5D786",
  },
  "indolent lymphomas": {
    IconComponent: MLPIndolentLymphIcon,
    color: "#FEB5DF",
  },
  melanoma: {
    IconComponent: MLPMelanomaIcon,
    color: "#C5D786",
  },
  "non-hodgkins lymphoma": {
    IconComponent: MLPNonHodgkinsIcon,
    color: "#B7CBEA",
  },
  "hodgkins lymphoma": {
    IconComponent: MLPHodgkinsLymIcon,
    color: "#FEB5DF",
  },
  bladder: {
    IconComponent: MLPBladderIcon,
    color: "#C5D786",
  },
  testis: {
    IconComponent: MLPTestisIcon,
    color: "#F5D867",
  },
  penile: {
    IconComponent: MLPPenileIcon,
    color: "#FEB5DF",
  },
  kidney: {
    IconComponent: MLPKidneyIcon,
    color: "#FFBEBE",
  },
  thymoma: {
    IconComponent: MLPThymomaIcon,
    color: "#C5D786",
  },
  mesothelioma: {
    IconComponent: MLPMesotheliomaIcon,
    color: "#FFBEBE",
  },
  "pns/saliva/nasal cavity": {
    IconComponent: MLPPNSIcon,
    color: "#FEB5DF",
  },
  larynx: {
    IconComponent: MLPLarynxIcon,
    color: "#B7CBEA",
  },
  vulva: {
    IconComponent: MLPVulvaIcon,
    color: "#C5D786",
  },
  "oral cavity": {
    IconComponent: MLPOralCavityIcon,
    color: "#F5D867",
  },
  vagina: {
    IconComponent: MLPVginaIcon,
    color: "#B7CBEA",
  },
  quantec: {
    IconComponent: MLPQuantecIcon,
    color: "#FEB5DF",
  },
};

/**
 * Renders the appropriate icon and color for a given disease/topic name
 * @param diseaseName - The name of the disease/topic (case-insensitive)
 * @param options - Optional configuration for icon size and fallback behavior
 * @returns An object with icon and color, or null if disease name is not provided
 */
export const getDiseaseIcon = (
  diseaseName?: string,
  options: DiseaseIconRendererOptions = {}
): DiseaseIconResult | null => {
  if (!diseaseName) return null;

  const { iconSize = "2xl:size-10 size-6", isFlashcardTopic = false } = options;
  const normalizedName = diseaseName.trim().replace(/\s+/g, " ").toLowerCase();

  // Look up in the map
  const diseaseConfig = DISEASE_ICON_MAP[normalizedName];

  if (diseaseConfig) {
    const { IconComponent, color } = diseaseConfig;
    return {
      icon: <IconComponent className={iconSize} />,
      color,
    };
  }

  // Default fallback
  return {
    icon: isFlashcardTopic ? (
      <MLPFlashCardIcon color="#000" className={iconSize} />
    ) : (
      <BookOpen className={iconSize} />
    ),
    color: "#FEB5DF",
  };
};

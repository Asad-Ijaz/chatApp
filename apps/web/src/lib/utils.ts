// import { type ClassValue, clsx } from "clsx";
// import { twMerge } from "tailwind-merge";

// export function cn(...inputs: ClassValue[]) {
//   return twMerge(clsx(inputs));
// }
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import CryptoJS from "crypto-js";

export const validateKeys = (payload: any): void => {
  if (!(payload instanceof FormData)) {
    Object.keys(payload).forEach((key) => {
      if (payload[key] === "" || payload[key] === null) {
        delete payload[key];
      }
    });
  }
};

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function encryptData(data: any, secretKey: string): string {
  const encryptedData = CryptoJS.AES.encrypt(
    JSON.stringify(data),
    secretKey
  ).toString();
  return encryptedData;
}

export function decryptData(data: string, secretKey: string): any {
  const decryptedData = CryptoJS.AES.decrypt(data, secretKey).toString(
    CryptoJS.enc.Utf8
  );
  return JSON.parse(decryptedData);
}

export const createWindowResizeHandler = (
  callback: (width: number) => void
): (() => void) => {
  const handleResize = () => {
    callback(window.innerWidth);
  };
  handleResize();
  window.addEventListener("resize", handleResize);
  return () => {
    window.removeEventListener("resize", handleResize);
  };
};

 
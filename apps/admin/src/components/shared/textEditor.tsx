// "use client";

// import React, { useMemo } from "react";
// import dynamic from "next/dynamic";
// import "react-quill-new/dist/quill.snow.css";

// const ReactQuill = dynamic(() => import("react-quill-new"), {
//   ssr: false,
//   loading: () => <div className="h-[200px] w-full bg-muted animate-pulse rounded-[20px]" />,
// });
// export const normalizeQuillHtml = (html = "") => {
//   return html
//     // Convert empty <p> or <p>&nbsp;</p> to <br />
//     .replace(/<p>(\s|&nbsp;)*<\/p>/g, "<br />");
// };
// type TextEditorProps = {
//   label?: string;
//   value: string;
//   onChange: (value: string) => void;
//   onBlur?: () => void;
//   name?: string;
//   placeholder?: string;
//   error?: string;
//   required?: boolean;
//   hideMedia?: boolean;
// };

// const TextEditor: React.FC<TextEditorProps> = ({
//   label,
//   value,
//   onChange,
//   onBlur,
//   name,
//   placeholder,
//   error,
//   required = false,
//   hideMedia = false,
// }) => {
//   const modules = useMemo(
//     () => ({
//       toolbar: [
//         [{ header: [1, 2, 3, 4, 5, 6, false] }],
//         ["bold", "italic", "underline", "strike"],
//         [{ list: "ordered" }, { list: "bullet" }],
//         [{ align: [] }],
//         hideMedia ? ["link"] : ["link", "image", "video"],
//         ["clean"],
//       ],
//     }),
//     [hideMedia]
//   );

//   return (
//     <div className="relative space-y-2">
//       {label && (
//         <label className="text-sm font-semibold text-foreground block">
//           {label}
//           {required && <span className="text-red-500 ml-1">*</span>}
//         </label>
//       )}

//       <div
//         className={`rounded-[20px] border ${
//           error ? "border-red-500" : "border-[#8D8D8B] "
//         } bg-transparent overflow-hidden`}
//       >
//         <ReactQuill
//           theme="snow"
//           value={value}
//           onChange={onChange}
//           className="!border-none [&_.ql-editor]:min-h-[250px] [&_.ql-editor]:text-base [&_.ql-container]:!border-none"
//           // Change this line to ensure onBlur is called without arguments
//           // that might confuse the parent handler
//           onBlur={() => onBlur && onBlur()}
//           placeholder={placeholder}
//           modules={modules}
//         />
//       </div>

//       {error && (
//         <p className="text-red-500 !text-[11px] pl-5 absolute -bottom-[18px] left-1">
//           {error}
//         </p>
//       )}

//       {name && <input type="hidden" name={name} value={value} />}
//     </div>
//   );
// };

// export default TextEditor;


"use client";

import React, { useMemo } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import Quill from "quill";

const ReactQuill = dynamic(() => import("react-quill-new"), {
  ssr: false,
  loading: () => (
    <div className="h-[200px] w-full bg-muted animate-pulse rounded-[20px]" />
  ),
});

/* -------------------- FONT SIZE CONFIG -------------------- */
if (typeof window !== "undefined") {
  const Size = Quill.import("attributors/style/size") as any;

  if (Size) {
    Size.whitelist = [
      "8px",
      "9px",
      "10px",
      "11px",
      "12px",
      "14px",
      "16px",
      "18px",
      "20px",
      "22px",
      "24px",
      "26px",
      "28px",
      "32px",
      "36px",
      "48px",
      "60px",
      "72px",
    ];
    Quill.register(Size, true);
  } else {
    console.warn("Quill Size attributor not found.");
  }

  /* -------------------- LINE HEIGHT CONFIG -------------------- */
  const lineHeights = ["1.0", "1.2", "1.5", "1.75", "2.0", "2.5", "3.0"];
  const Parchment = Quill.import("parchment") as any;
  const StyleAttributor = Parchment?.Attributor?.Style || Quill.import("attributors/style/size")?.constructor;

  if (StyleAttributor) {
    const LineHeightStyle = new StyleAttributor("lineHeight", "line-height", {
      scope: Parchment.Scope.BLOCK,
      whitelist: lineHeights,
    });
    Quill.register(LineHeightStyle, true);
  } else {
    console.warn("Quill StyleAttributor not found, cannot apply LineHeightStyle.");
  }
}
const lineHeights = ["1.0", "1.2", "1.5", "1.75", "2.0", "2.5", "3.0"];

/* -------------------- HTML NORMALIZER -------------------- */

export const normalizeQuillHtml = (html = "") => {
  return html.replace(/<p>(\s|&nbsp;)*<\/p>/g, "<br />");
};

/* -------------------- TYPES -------------------- */

type TextEditorProps = {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  hideMedia?: boolean;
};

/* -------------------- COMPONENT -------------------- */

const TextEditor: React.FC<TextEditorProps> = ({
  label,
  value,
  onChange,
  onBlur,
  name,
  placeholder,
  error,
  required = false,
  hideMedia = false,
}) => {

  const modules = useMemo(
    () => ({
      toolbar: [
        [{ header: [1, 2, 3, 4, 5, 6, false] }],

        /* FONT SIZE DROPDOWN */
        [{   size: [
    
    "12px",
    "14px",
    "16px",
    "18px",
    "20px",
    "24px",
    "28px",
    "32px",
    "36px",
    "48px",
    "60px",
    "72px"
  ]
 }],

        /* LINE HEIGHT DROPDOWN */
        [{ lineHeight: lineHeights }],

        ["bold", "italic", "underline", "strike"],

        [{ list: "ordered" }, { list: "bullet" }],

        [{ align: [] }],

        hideMedia ? ["link"] : ["link", "image", "video"],

        ["clean"],
      ],
    }),
    [hideMedia]
  );

  return (
    <div className="relative space-y-2">
      
      {label && (
        <label className="text-sm font-semibold text-foreground block">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div
        className={`rounded-[20px] border ${
          error ? "border-red-500" : "border-[#8D8D8B]"
        } bg-transparent`}
      >
        <ReactQuill
          theme="snow"
          value={value}
          onChange={onChange}
          className="
            !border-none
            [&_.ql-editor]:min-h-[250px]
            [&_.ql-editor]:text-base
            [&_.ql-container]:!border-none
          "
          onBlur={() => onBlur && onBlur()}
          placeholder={placeholder}
          modules={modules}
        />
      </div>

      {error && (
        <p className="text-red-500 !text-[11px] pl-5 absolute -bottom-[18px] left-1">
          {error}
        </p>
      )}

      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
};

export default TextEditor;

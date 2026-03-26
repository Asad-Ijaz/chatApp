import * as Yup from "yup";

export const questionValidationSchema = Yup.object().shape({
  isMiscellaneous: Yup.boolean().required("Miscellaneous is required"),
  uniqueId: Yup.string().required("Unique ID is required"),
  topic: Yup.string()
    .required("Topic is required")
    .test("topic-required", "Topic is required", (value) => {
      return value !== null && value !== undefined && value.trim().length > 0;
    }),

  questionText: Yup.string().required("Question is required"),
  questionType: Yup.string().required("Question type is required"),
  correctAnswer: Yup.string().when("questionType", {
    is: "mcq",
    then: (schema) =>
      schema
        .required("Correct answer is required")
        .matches(/^[ABCDE]$/i, "Correct answer must be A, B, C, D, or E")
        .test(
          "validate-option-e-exists",
          "Option E must have a value if selected as correct answer",
          function (value) {
            const optionsForAnswer = this.parent.optionsForAnswer;
            // If E is selected as correct answer, option E must exist and have a value
            if (value && value.toUpperCase() === "E") {
              // Check if optionsForAnswer exists and has at least 5 items
              if (
                !optionsForAnswer ||
                !Array.isArray(optionsForAnswer) ||
                optionsForAnswer.length < 5
              ) {
                return this.createError({
                  message:
                    "Option E must have a value if selected as correct answer",
                });
              }
              // Check if option E (index 4) has a non-empty value
              const optionE = optionsForAnswer[4];
              if (
                !optionE ||
                (typeof optionE === "string" && !optionE.trim())
              ) {
                return this.createError({
                  message:
                    "Option E must have a value if selected as correct answer",
                });
              }
            }
            return true;
          }
        ),
    otherwise: (schema) => schema.required("Answer is required"),
  }),
  optionsForAnswer: Yup.array()
    .of(
      Yup.string().test("validate-option-by-index", function (value) {
        // Get the path to extract the index
        const path = this.path || "";
        // Extract index from path (handles "optionsForAnswer[0]", "optionsForAnswer.0", or just "0")
        const bracketMatch = path.match(/\[(\d+)\]/);
        const dotMatch = path.match(/\.(\d+)$/);
        const directMatch = /^\d+$/.test(path) ? path.match(/^(\d+)$/) : null;
        const match = bracketMatch || dotMatch || directMatch;
        if (!match || !match[1]) return true;

        const index = parseInt(match[1], 10);
        const isEmpty =
          !value || (typeof value === "string" && value.trim().length === 0);

        // First 4 options (A, B, C, D) are required
        if (index < 4) {
          if (isEmpty) {
            return this.createError({
              message: "Option is required",
            });
          }
        }
        // 5th option (E) is optional - don't create error if empty (allow submission)
        // The UI component will show "optional" text, but this won't block submission
        else if (index === 4) {
          // Option E is optional, so always return true (no validation error)
          return true;
        }

        return true;
      })
    )
    .when("questionType", {
      is: "mcq",
      then: (schema) =>
        schema
          .min(4, "All 4 options (A, B, C, D) are required")
          .max(5, "Maximum 5 options allowed (A, B, C, D, E)")
          .test(
            "validate-first-four-required",
            "All 4 options (A, B, C, D) are required",
            (value) => {
              if (!value || value.length < 4) return false;
              // Only validate first 4 options are filled
              const firstFour = value.slice(0, 4);
              // return firstFour.every(
              //   (option: string | undefined) =>
              //     option && option?.trim().length > 0
              // );
              return firstFour.every((option: any) => {
                // Handle both string and object formats
                if (typeof option === "string") {
                  return option && option.trim().length > 0;
                } else if (option && typeof option === "object") {
                  // Handle object format: { key: "A", text: "..." }
                  const text = option.text || option.value || "";
                  return (
                    text && typeof text === "string" && text.trim().length > 0
                  );
                }
                return false;
              });
            }
          ),
      otherwise: (schema) => schema,
    }),
  explanation: Yup.string().when("questionType", {
    is: "mcq",
    then: (schema) => schema.required("Explanation is required"),
    otherwise: (schema) => schema,
  }),
  source: Yup.string().when("questionType", {
    is: "mcq",
    then: (schema) => schema.required("Source is required"),
    otherwise: (schema) => schema.required("Source is required"),
  }),
  references: Yup.array().when("questionType", {
    is: "descriptive",
    then: (schema) =>
      schema
        .of(Yup.string().required("Reference is required"))
        .min(1, "At least one reference is required"),
    otherwise: (schema) => schema,
  }),
  urlLinks: Yup.array().when("questionType", {
    is: "mcq",
    then: (schema) => schema.optional(),
    otherwise: (schema) => schema.optional(),
  }),
  ytLink: Yup.array().when("questionType", {
    is: "descriptive",
    then: (schema) => schema.optional(),
    otherwise: (schema) => schema.optional(),
  }),
  mediaForQuestion: Yup.array().optional(),
  mediaForAnswer: Yup.array().optional(),
});

// Separate validation schema for descriptive question types
export const descriptiveQuestionValidationSchema = Yup.object().shape({
  isMiscellaneous: Yup.boolean().required("Miscellaneous is required"),
  uniqueId: Yup.string().required("Unique ID is required"),
  topic: Yup.array()
    .of(Yup.string().required())
    .min(1, "At least one topic is required")
    .required("Topic is required"),
    questionText: Yup.string()
    .trim()
    .required("Question is required"),
  // questionText: Yup.string().required("Question is required"),
  // questionType: Yup.string().oneOf(
  //   ["descriptive"],
  //   "Question type must be descriptive"
  // ),
  correctAnswer: Yup.string().required("Answer is required"),
  mediaForQuestion: Yup.array().optional(),
  mediaForAnswer: Yup.array().optional(),
  references: Yup.array().optional(),
  ytLink: Yup.array().of(Yup.string()).optional(),
  // source: Yup.string().optional(),
});

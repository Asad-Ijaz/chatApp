import { useFormik } from "formik";
import React, { useState, useEffect, useMemo } from "react";
import { questionValidationSchema } from "../../../../lib/validations";
import MultiSelect from "@repo/ui/components/ui/multiselect";
import { useMcqTopics } from "../../../../lib/hooks/useMcqTopics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@repo/ui/components/ui/switch";
import {
  Select,
  SelectItem,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import QuestionOptionsInput from "../../../../components/shared/questionOptionsInput";
import { MLPCloseIcon } from "@/components/shared/icons";
import ModelBox from "@/components/shared/modelBox";
import TextEditor from "../../../../components/shared/textEditor";
import { Typography } from "@/components/shared/typography";

const CrateQuestionModelForm = ({
  question,
  onSubmit,
  processing,
  isOpen,
  onClose,
  topicId,
}: {
  question: any;
  onSubmit: (data: any) => void;
  processing: boolean;
  isOpen: boolean;
  onClose: () => void;
  topicId: string;
}) => {
  const { topics, isLoading } = useMcqTopics({ limit: 1000 });
  const [mediaForQuestionInput, setMediaForQuestionInput] = useState({
    url: "",
    type: "image" as "image" | "video",
  });
  const [mediaForAnswerInput, setMediaForAnswerInput] = useState({
    url: "",
    type: "image" as "image" | "video",
  });
  // Helper function to get question ID (handles both _id and id)
  const getQuestionId = (q: any) => q?.id || q?._id;

  // Memoize question to prevent unnecessary re-renders
  const questionMemo = useMemo(() => question, [getQuestionId(question)]);

  const [urlLinkInput, setUrlLinkInput] = useState("");

  // Find topic name based on topicId
  const topicName = useMemo(
    () => topics?.find((topic: any) => topic._id === topicId)?.name || "",
    [topics, topicId],
  );

  const formik = useFormik({
    initialValues: {
      isMiscellaneous: questionMemo?.isMiscellaneous || false,
      uniqueId: questionMemo?.uniqueId || "",
      topic: topicId || questionMemo?.topic?._id || "",
      questionText: questionMemo?.questionText || "",
      questionType: "mcq",
      correctAnswer: questionMemo?.correctAnswer?.toUpperCase() || "",
      explanation: questionMemo?.explanation || "",
      source: questionMemo?.source || "",
      optionsForAnswer: questionMemo?.optionsForAnswer
        ? questionMemo.optionsForAnswer.map((opt: any) =>
            typeof opt === "string" ? opt : opt?.text || "",
          )
        : ([] as any[]),
      mediaForQuestion: questionMemo?.mediaForQuestion || ([] as any[]),
      mediaForAnswer: questionMemo?.mediaForAnswer || ([] as any[]),
      urlLinks: questionMemo?.urlLink || ([] as any[]),
    },
    enableReinitialize: true,
    validationSchema: questionValidationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (data) => {
      // Transform optionsForAnswer from strings to objects for MCQ
      let optionsForAnswer = data.optionsForAnswer;
      let correctAnswer = data.correctAnswer;

      if (Array.isArray(optionsForAnswer)) {
        // Convert array of strings to array of objects
        const optionKeys = ["A", "B", "C", "D", "E"];
        // Filter out empty option E (index 4) since it's optional
        optionsForAnswer = optionsForAnswer
          .map((option: string, index: number) => ({
            key: optionKeys[index] || String.fromCharCode(65 + index),
            text: option,
          }))
          .filter((opt: any, index: number) => {
            // Keep first 4 options (A-D) always, filter out empty E
            if (index < 4) return true;
            // For option E (index 4), only include if it has a value
            return opt.text && opt.text.trim().length > 0;
          });

        // Convert correctAnswer to uppercase
        if (typeof correctAnswer === "string") {
          correctAnswer = correctAnswer.toUpperCase().trim();
        }
      }

      const apiPayload: any = {
        topic: topicId,
        isMiscellaneous: data.isMiscellaneous,
        uniqueId: data.uniqueId,
        questionText: data.questionText,
        // questionType: "mcq",
        correctAnswer: correctAnswer,
        mediaForQuestion: data.mediaForQuestion,
        mediaForAnswer: data.mediaForAnswer,
        optionsForAnswer: optionsForAnswer,
        explanation: data.explanation,
        source: data.source,
        urlLink: data.urlLinks,
      };
      console.log(apiPayload, "apiPayload");
      onSubmit(apiPayload);
    },
  });

  const {
    values,
    errors,
    touched,
    handleSubmit,
    handleBlur,
    setFieldValue,
    setFieldError,
    validateField,
    setFieldTouched,
    getFieldProps,
  } = formik;

  // Clear correct answer if E is selected but option E is empty
  useEffect(() => {
    if (values.correctAnswer?.toUpperCase() === "E") {
      const optionE = values.optionsForAnswer?.[4];
      const hasOptionE =
        optionE &&
        (typeof optionE === "string"
          ? optionE.trim().length > 0
          : optionE?.text && optionE.text.trim().length > 0);

      // If E is selected but option E is empty, clear it
      if (!hasOptionE) {
        setFieldValue("correctAnswer", "");
        setFieldError("correctAnswer", undefined);
      }
    }
  }, [
    values.optionsForAnswer,
    values.correctAnswer,
    setFieldValue,
    setFieldError,
  ]);

  // Ensure questionType is always set to "mcq"
  useEffect(() => {
    if (values.questionType !== "mcq") {
      setFieldValue("questionType", "mcq", false);
    }
  }, [values.questionType, setFieldValue]);

  // Ensure topic is set to topicId
  useEffect(() => {
    if (topicId && values.topic !== topicId) {
      setFieldValue("topic", topicId, false);
    }
  }, [topicId, values.topic, setFieldValue]);

  const handleAddMediaForQuestion = () => {
    if (mediaForQuestionInput.url.trim()) {
      formik.setFieldValue("mediaForQuestion", [
        ...formik.values.mediaForQuestion,
        {
          url: mediaForQuestionInput.url.trim(),
          type: mediaForQuestionInput.type,
        },
      ]);
      setMediaForQuestionInput({ url: "", type: "image" });
    }
  };

  const handleRemoveMediaForQuestion = (index: number) => {
    const newMedia = formik.values.mediaForQuestion.filter(
      (_: any, i: number) => i !== index,
    );
    formik.setFieldValue("mediaForQuestion", newMedia);
  };

  const handleAddMediaForAnswer = () => {
    if (mediaForAnswerInput.url.trim()) {
      formik.setFieldValue("mediaForAnswer", [
        ...formik.values.mediaForAnswer,
        {
          url: mediaForAnswerInput.url.trim(),
          type: mediaForAnswerInput.type,
        },
      ]);
      setMediaForAnswerInput({ url: "", type: "image" });
    }
  };

  const handleRemoveMediaForAnswer = (index: number) => {
    const newMedia = formik.values.mediaForAnswer.filter(
      (_: any, i: number) => i !== index,
    );
    formik.setFieldValue("mediaForAnswer", newMedia);
  };

  const handleAddUrlLink = () => {
    if (urlLinkInput.trim()) {
      const newUrlLinks = [...formik.values.urlLinks, urlLinkInput.trim()];
      formik.setFieldValue("urlLinks", newUrlLinks);
      formik.setFieldTouched("urlLinks", true);
      // Clear error when url link is added
      if (newUrlLinks.length > 0) {
        formik.setFieldError("urlLinks", undefined);
      }
      setUrlLinkInput("");
    }
  };

  const handleRemoveUrlLink = (index: number) => {
    const newUrlLinks = formik.values.urlLinks.filter(
      (_: string, i: number) => i !== index,
    );
    formik.setFieldValue("urlLinks", newUrlLinks);
    formik.setFieldTouched("urlLinks", true);
    // Validate to show error if no url links remain
    if (newUrlLinks.length === 0) {
      formik.validateField("urlLinks");
    } else {
      formik.setFieldError("urlLinks", undefined);
    }
  };

  return (
    <ModelBox
      open={isOpen}
      onClose={onClose}
      title={
        getQuestionId(questionMemo) ? "Update Question" : "Create Question"
      }
    >
      <form onSubmit={handleSubmit} className="w-full mt-3">
        <div className="space-y-4">
          <div className="flex items-center justify-between w-full">
            <div className="!bg-[#FEB5DF] border border-primay   w-auto h-[28px] rounded-[20px] px-2 justify-center flex items-center gap-[8px]">
              <Typography
                variant="TRegularCaption"
                className="pt-[2px] !font-acorn flex-1 text-black text-center"
              >
                {topicName || "Loading..."}
              </Typography>
            </div>
            <div className="flex items-center justify-end gap-2">
              <label
                htmlFor="isMiscellaneous"
                className="text-sm 2xl:text-base font-ttCommons font-medium text-black"
              >
                Miscellaneous :
              </label>
              <Switch
                id="isMiscellaneous"
                checked={values.isMiscellaneous}
                onCheckedChange={(checked: boolean) => {
                  setFieldValue("isMiscellaneous", checked);
                }}
              />
            </div>
          </div>
          <Input
            type="text"
            label="Unique ID"
            placeholder="Enter unique ID"
            className="!bg-background"
            {...getFieldProps("uniqueId")}
            error={
              touched.uniqueId && errors.uniqueId
                ? (errors.uniqueId as string)
                : undefined
            }
          />
          {/* Hidden input to bind topic field to Formik for validation */}
          <input
            type="hidden"
            {...getFieldProps("topic")}
            value={values.topic || topicId || ""}
          />
          {/* <div>
            <Input
              type="text"
              label="Topic"
              value={isLoading ? "Loading..." : topicName || ""}
              className="!bg-background"
              readOnly
              disabled
            />
            <input
              type="hidden"
              {...getFieldProps("topic")}
              value={values.topic || topicId || ""}
            />
          </div> */}
          <TextEditor
            label="Question"
            placeholder="Enter question"
            value={values.questionText}
            name="questionText"
            required={true} // Adding the asterisk for UI
            onChange={(value) => {
              const cleaned = value;

              setFieldValue("questionText", cleaned);
            }}
            onBlur={() => {
              setFieldTouched("questionText", true);
            }}
            error={
              touched.questionText && errors.questionText
                ? (errors.questionText as string)
                : undefined
            }
          />
          {/* <Input
            type="text"
            label="Question"
            placeholder="Enter question "
            className="!bg-background"
            {...getFieldProps("questionText")}
            error={
              touched.questionText && errors.questionText
                ? (errors.questionText as string)
                : undefined
            }
          /> */}
          <Input
            type="text"
            label="Question Type"
            value="MCQ"
            className="!bg-background"
            readOnly
            disabled
          />
          <QuestionOptionsInput
            errors={
              Array.isArray(errors.optionsForAnswer)
                ? errors.optionsForAnswer
                : errors.optionsForAnswer
            }
            touched={touched.optionsForAnswer}
            values={{
              questions: [
                {
                  questionType: "mcq",
                  question: values.questionText,
                  options: values.optionsForAnswer || ["", "", "", "", ""],
                },
              ],
            }}
            setValues={(newValues: any) => {
              if (newValues?.questions?.[0]?.options) {
                const options = newValues.questions[0].options;
                setFieldValue("optionsForAnswer", options);
                setFieldTouched("optionsForAnswer", true);

                if (options.every((opt: string) => opt && opt.trim() !== "")) {
                  setFieldError("optionsForAnswer", undefined);
                } else {
                  validateField("optionsForAnswer");
                }
              }
            }}
          />
          <div className="relative flex flex-col gap-2">
            <p className="text-sm 2xl:text-base font-ttCommons font-medium text-black">
              Select Correct Answer
            </p>
            <Select
              value={values.correctAnswer || ""}
              onValueChange={(value) => {
                setFieldValue("correctAnswer", value);
                setFieldTouched("correctAnswer", true);
                if (value) {
                  setFieldError("correctAnswer", undefined);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select correct answer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="A">A</SelectItem>
                <SelectItem value="B">B</SelectItem>
                <SelectItem value="C">C</SelectItem>
                <SelectItem value="D">D</SelectItem>
                {(() => {
                  // Check if option E exists and has a value
                  const optionE = values.optionsForAnswer?.[4];
                  const hasOptionE =
                    optionE &&
                    (typeof optionE === "string"
                      ? optionE.trim().length > 0
                      : optionE?.text && optionE.text.trim().length > 0);

                  // Only show E option if it has a value
                  return hasOptionE ? (
                    <SelectItem value="E">E</SelectItem>
                  ) : null;
                })()}
              </SelectContent>
            </Select>
            {touched.correctAnswer &&
              errors.correctAnswer &&
              !values.correctAnswer && (
                <p className="text-red-500 !text-[11px] ml-1 absolute -bottom-[18px] left-5">
                  {errors.correctAnswer as string}
                </p>
              )}
          </div>
          <div className="space-y-2 relative">
            <label className="text-sm font-semibold text-foreground block">
              Explanation
            </label>
            <Textarea
              placeholder="Enter explanation"
              className="bg-background min-h-[120px]  "
              value={values.explanation || ""}
              onChange={(e) => {
                setFieldValue("explanation", e.target.value);
              }}
              onBlur={(e) => {
                handleBlur(e);
                setFieldTouched("explanation", true);
              }}
              name="explanation"
            />
            {touched.explanation && errors.explanation && (
              <p
                className={`text-red-500 !text-[11px]  ml-1 absolute  -bottom-[18px] left-5`}
              >
                {errors.explanation as string}
              </p>
            )}
          </div>
          <Input
            type="text"
            label="Enter Source"
            placeholder="Enter source"
            className="bg-background"
            {...getFieldProps("source")}
            error={
              touched.source && errors.source
                ? (errors.source as string)
                : undefined
            }
          />
          <div className="flex flex-col gap-8">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground block">
                Media for Question
              </label>
              <div className="flex gap-2 w-full justify-between">
                <div className=" flex w-full  flex-1   gap-2 items-center">
                  <Select
                    value={mediaForQuestionInput.type}
                    onValueChange={(value: "image" | "video") =>
                      setMediaForQuestionInput((prev) => ({
                        ...prev,
                        type: value,
                      }))
                    }
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="url"
                    placeholder="Enter media URL"
                    className="bg-background flex-1"
                    value={mediaForQuestionInput.url}
                    onChange={(e) =>
                      setMediaForQuestionInput((prev) => ({
                        ...prev,
                        url: e.target.value,
                      }))
                    }
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddMediaForQuestion();
                      }
                    }}
                  />
                </div>
                <Button
                  type="button"
                  variant="secondaryBg"
                  size="sm"
                  onClick={handleAddMediaForQuestion}
                  disabled={!mediaForQuestionInput.url.trim()}
                >
                  Add
                </Button>
              </div>
              {values.mediaForQuestion.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {values.mediaForQuestion.map((media: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary/20 rounded-[16px] border border-primary"
                    >
                      <span className="text-xs font-medium text-gray-600">
                        {media.type}:
                      </span>
                      <a
                        href={media.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline max-w-[200px] truncate"
                      >
                        {media.url}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRemoveMediaForQuestion(index)}
                        className="text-gray-500 hover:text-red-500 transition-colors ml-1"
                      >
                        <MLPCloseIcon color="#EF4444" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Media for Answer */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground block">
                Media for Answer
              </label>
              <div className="flex gap-2 w-full justify-between">
                <div className=" flex w-full  flex-1     gap-2 items-center">
                  <Select
                    value={mediaForAnswerInput.type}
                    onValueChange={(value: "image" | "video") =>
                      setMediaForAnswerInput((prev) => ({
                        ...prev,
                        type: value,
                      }))
                    }
                  >
                    <SelectTrigger className="w-[120px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    type="url"
                    placeholder="Enter media URL"
                    className="bg-background flex-1"
                    value={mediaForAnswerInput.url}
                    onChange={(e) =>
                      setMediaForAnswerInput((prev) => ({
                        ...prev,
                        url: e.target.value,
                      }))
                    }
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddMediaForAnswer();
                      }
                    }}
                  />
                </div>
                <Button
                  type="button"
                  variant="secondaryBg"
                  size="sm"
                  onClick={handleAddMediaForAnswer}
                  disabled={!mediaForAnswerInput.url.trim()}
                >
                  Add
                </Button>
              </div>
              {values.mediaForAnswer.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {values.mediaForAnswer.map((media: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary/20 rounded-[16px] border border-primary"
                    >
                      <span className="text-xs font-medium text-gray-600">
                        {media.type}:
                      </span>
                      <a
                        href={media.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 hover:underline max-w-[200px] truncate"
                      >
                        {media.url}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRemoveMediaForAnswer(index)}
                        className="text-gray-500 hover:text-red-500 transition-colors ml-1"
                      >
                        <MLPCloseIcon color="#EF4444" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* url links */}
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground block">
                Url Links
              </label>
              <div className="flex gap-2 w-full justify-between">
                <Input
                  type="text"
                  placeholder="Enter url link"
                  className="bg-background w-full"
                  value={urlLinkInput}
                  onChange={(e) => setUrlLinkInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddUrlLink();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="secondaryBg"
                  size="sm"
                  onClick={handleAddUrlLink}
                  disabled={!urlLinkInput.trim()}
                >
                  Add
                </Button>
              </div>
              <div className="relative">
                {values.urlLinks.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {values.urlLinks.map((urlLink: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-1.5 bg-primary/20 rounded-[16px] border border-primary"
                      >
                        <a
                          href={
                            urlLink.startsWith("http")
                              ? urlLink
                              : `https://${urlLink}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline max-w-[200px] truncate"
                        >
                          {urlLink}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRemoveUrlLink(index)}
                          className="text-gray-500 hover:text-red-500 transition-colors ml-1"
                        >
                          <MLPCloseIcon color="#EF4444" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {touched.urlLinks &&
                  errors.urlLinks &&
                  (!values.urlLinks || values.urlLinks.length === 0) && (
                    <p className="text-red-500 !text-[11px]  ml-1 absolute  -bottom-[6px] left-5">
                      {typeof errors.urlLinks === "string"
                        ? errors.urlLinks
                        : "At least one url link is required"}
                    </p>
                  )}
              </div>
            </div>
          </div>
          <Button loading={processing} type="submit" className="w-full">
            {getQuestionId(questionMemo) ? "Update" : "Create"}
          </Button>
        </div>
      </form>
    </ModelBox>
  );
};

export default CrateQuestionModelForm;

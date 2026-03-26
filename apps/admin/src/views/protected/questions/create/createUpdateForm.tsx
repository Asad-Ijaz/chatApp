import { useFormik } from "formik";
import React, { useState, useEffect, useMemo } from "react";
import { questionValidationSchema } from "../../../../lib/validations";
import MultiSelect from "@repo/ui/components/ui/multiselect";
import { useTopics } from "../../../../lib/hooks/usetopics";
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

const CreateUpdateForm = ({
  question,
  onSubmit,
  processing,
}: {
  question: any;
  onSubmit: (data: any, topic: string) => void;
  processing: boolean;
}) => {
  const { folders, isLoading } = useTopics({ limit: 1000 });
  const topics = useMemo(() => {
    return folders?.flatMap((folder: any) => folder.topics);
  }, [folders]);
  const [mediaForQuestionInput, setMediaForQuestionInput] = useState({
    url: "",
    type: "image" as "image" | "video",
  });
  const [mediaForAnswerInput, setMediaForAnswerInput] = useState({
    url: "",
    type: "image" as "image" | "video",
  });
  console.log(question, "question");
  const [referenceInput, setReferenceInput] = useState("");
  const [urlLinkInput, setUrlLinkInput] = useState("");
  const [youtubeLinkInput, setYoutubeLinkInput] = useState("");
  const formik = useFormik({
    initialValues: {
      isMiscellaneous: question?.isMiscellaneous || false,
      uniqueId: question?.uniqueId || "",
      topic: question?.topic?._id || "",
      questionText: question?.questionText || "",
      questionType: question?.questionType || "",
      correctAnswer: question?.correctAnswer?.toUpperCase() || "",
      explanation: question?.explanation || "",
      source: question?.source || "",
      optionsForAnswer: question?.optionsForAnswer
        ? question.optionsForAnswer.map((opt: any) =>
            typeof opt === "string" ? opt : opt?.text || "",
          )
        : ([] as any[]),
      mediaForQuestion: question?.mediaForQuestion || ([] as any[]),
      mediaForAnswer: question?.mediaForAnswer || ([] as any[]),
      references: question?.references || ([] as any[]),
      urlLinks: question?.urlLink || ([] as any[]),
      ytLink: question?.ytLink || ([] as any[]),
    },
    enableReinitialize: true,
    validationSchema: questionValidationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (data) => {
      // Transform optionsForAnswer from strings to objects for MCQ
      let optionsForAnswer = data.optionsForAnswer;
      let correctAnswer = data.correctAnswer;

      if (data.questionType === "mcq" && Array.isArray(optionsForAnswer)) {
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
        isMiscellaneous: data.isMiscellaneous,
        uniqueId: data.uniqueId,
        questionText: data.questionText,
        questionType: data.questionType,
        correctAnswer: correctAnswer,
        mediaForQuestion: data.mediaForQuestion,
      };
      if (data.questionType === "descriptive") {
        apiPayload.mediaForAnswer = data.mediaForAnswer;
        apiPayload.references = data.references;
        apiPayload.ytLink = data.ytLink;
      }

      if (data.questionType === "mcq") {
        apiPayload.optionsForAnswer = optionsForAnswer;
        apiPayload.explanation = data.explanation;
        apiPayload.source = data.source;
        apiPayload.urlLink = data.urlLinks;
      }

      onSubmit(apiPayload, data.topic);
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
    if (
      values.questionType === "mcq" &&
      values.correctAnswer?.toUpperCase() === "E"
    ) {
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
    values.questionType,
    setFieldValue,
    setFieldError,
  ]);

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

  const handleAddReference = () => {
    if (referenceInput.trim()) {
      const newReferences = [
        ...formik.values.references,
        referenceInput.trim(),
      ];
      formik.setFieldValue("references", newReferences);
      formik.setFieldTouched("references", true);
      // Clear error when reference is added
      if (newReferences.length > 0) {
        formik.setFieldError("references", undefined);
      }
      setReferenceInput("");
    }
  };

  const handleRemoveReference = (index: number) => {
    const newReferences = formik.values.references.filter(
      (_: string, i: number) => i !== index,
    );
    formik.setFieldValue("references", newReferences);
    formik.setFieldTouched("references", true);
    // Validate to show error if no references remain
    if (newReferences.length === 0) {
      formik.validateField("references");
    } else {
      formik.setFieldError("references", undefined);
    }
  };
  const handleAddUrlLink = () => {
    if (urlLinkInput.trim()) {
      const newUrlLinks = [...formik.values.urlLinks, urlLinkInput.trim()];
      formik.setFieldValue("urlLinks", newUrlLinks);
      formik.setFieldTouched("urlLinks", true);
      // Clear error when reference is added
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
  const handleAddYoutubeLink = () => {
    if (youtubeLinkInput.trim()) {
      const newYtLinks = [...formik.values.ytLink, youtubeLinkInput.trim()];
      formik.setFieldValue("ytLink", newYtLinks);
      formik.setFieldTouched("ytLink", true);
      // Clear error when reference is added
      if (newYtLinks.length > 0) {
        formik.setFieldError("ytLink", undefined);
      }
      setYoutubeLinkInput("");
    }
  };

  const handleRemoveYoutubeLink = (index: number) => {
    const newYtLinks = formik.values.ytLink.filter(
      (_: string, i: number) => i !== index,
    );
    formik.setFieldValue("ytLink", newYtLinks);
    formik.setFieldTouched("ytLink", true);
    // Validate to show error if no youtube links remain
    if (newYtLinks.length === 0) {
      formik.validateField("ytLink");
    } else {
      formik.setFieldError("ytLink", undefined);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="space-y-8">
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
        <MultiSelect
          label="Select Topic"
          singleSelect={true}
          selectionLimit={1}
          closeOnSelect={true}
          hidePlaceholder={true}
          options={
            isLoading
              ? []
              : topics?.map((topic: any) => ({
                  name: topic.name,
                  _id: topic._id,
                }))
          }
          selectedValues={
            isLoading || !values.topic
              ? []
              : (() => {
                  const foundTopic = topics?.find(
                    (topic: any) => topic._id === values.topic,
                  );
                  return foundTopic
                    ? [{ name: foundTopic.name, _id: foundTopic._id }]
                    : [];
                })()
          }
          onSelect={(selectedList) => {
            const selected = selectedList[0];
            if (selected && selected._id) {
              setFieldValue("topic", selected._id);
              setFieldTouched("topic", true);
              setFieldError("topic", undefined);
            }
          }}
          onRemove={() => {
            setFieldValue("topic", "");
            setFieldTouched("topic", true);
            validateField("topic");
          }}
          placeholder={"Select Topics"}
          error={
            touched.topic && errors.topic && !values.topic
              ? (errors.topic as string)
              : undefined
          }
          touched={!!touched.topic}
        />
        <Input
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
        />
        <div className="relative flex flex-col gap-2">
          <p className=" text-sm 2xl:text-base font-ttCommons font-medium text-black">
            Select Question Type
          </p>
          <Select
            value={values.questionType || ""}
            onValueChange={(value) => {
              // Clear error BEFORE setting value to prevent flash
              if (value) {
                setFieldError("questionType", undefined);
              }
              setFieldValue("questionType", value, false); // Disable validation on change
              setFieldTouched("questionType", true);

              // Clear optionsForAnswer when switching to descriptive
              if (value === "descriptive") {
                setFieldValue("optionsForAnswer", []);
              } else if (value === "mcq") {
                // Ensure optionsForAnswer has 5 empty strings for MCQ (E is optional)
                if (
                  !values.optionsForAnswer ||
                  values.optionsForAnswer.length === 0
                ) {
                  setFieldValue("optionsForAnswer", ["", "", "", "", ""]);
                } else if (values.optionsForAnswer.length === 4) {
                  // If only 4 options exist, add empty 5th option for validation
                  setFieldValue("optionsForAnswer", [
                    ...values.optionsForAnswer,
                    "",
                  ]);
                }
                // If correctAnswer is not a single letter, clear it for MCQ
                const currentAnswer = values.correctAnswer || "";
                if (currentAnswer && !/^[ABCD]$/i.test(currentAnswer.trim())) {
                  setFieldValue("correctAnswer", "");
                }
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select question type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mcq">MCQ</SelectItem>
              <SelectItem value="descriptive">Descriptive</SelectItem>
            </SelectContent>
          </Select>
          {touched.questionType &&
            errors.questionType &&
            !values.questionType && (
              <p className="text-red-500 !text-[11px] ml-1 absolute -bottom-[8px] left-5">
                {errors.questionType as string}
              </p>
            )}
          <div>
            {values.questionType === "mcq" && (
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

                    if (
                      options.every((opt: string) => opt && opt.trim() !== "")
                    ) {
                      setFieldError("optionsForAnswer", undefined);
                    } else {
                      validateField("optionsForAnswer");
                    }
                  }
                }}
              />
            )}

            {values.questionType === "descriptive" && (
              <div className="space-y-2 relative">
                <label className="text-sm font-semibold text-foreground block">
                  Answer
                </label>
                <Textarea
                  placeholder="Enter answer"
                  className="bg-background min-h-[120px] !capitalize-first"
                  value={values.correctAnswer || ""}
                  onChange={(e) => {
                    setFieldValue("correctAnswer", e.target.value);
                  }}
                  onBlur={(e) => {
                    handleBlur(e);
                    setFieldTouched("correctAnswer", true);
                  }}
                  name="correctAnswer"
                />
                {touched.correctAnswer && errors.correctAnswer && (
                  <p className="text-red-500 !text-[11px] ml-1 absolute -bottom-[18px] left-5">
                    {errors.correctAnswer as string}
                  </p>
                )}
              </div>
            )}

            {values.questionType === "mcq" && (
              <div className="relative flex flex-col gap-2 mt-8">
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
                    <p className="text-red-500 !text-[11px] ml-1 absolute -bottom-[26px] left-5">
                      {errors.correctAnswer as string}
                    </p>
                  )}
              </div>
            )}
          </div>
        </div>

        {values?.questionType === "mcq" && (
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
        )}
        {values?.questionType === "mcq" && (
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
        )}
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
          {values?.questionType === "descriptive" && (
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
          )}
          {/* References */}
          {values?.questionType === "descriptive" && (
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground block">
                References
              </label>
              <div className="flex gap-2 w-full justify-between">
                <Input
                  type="text"
                  placeholder="Enter reference URL or text"
                  className="bg-background w-full"
                  value={referenceInput}
                  onChange={(e) => setReferenceInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddReference();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="secondaryBg"
                  size="sm"
                  onClick={handleAddReference}
                  disabled={!referenceInput.trim()}
                >
                  Add
                </Button>
              </div>
              <div className="relative">
                {values.references.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {values.references.map((ref: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-1.5 bg-primary/20 rounded-[16px] border border-primary"
                      >
                        <a
                          href={ref.startsWith("http") ? ref : `https://${ref}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline max-w-[200px] truncate"
                        >
                          {ref}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRemoveReference(index)}
                          className="text-gray-500 hover:text-red-500 transition-colors ml-1"
                        >
                          <MLPCloseIcon color="#EF4444" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {touched.references &&
                  errors.references &&
                  (!values.references || values.references.length === 0) && (
                    <p className="text-red-500 !text-[11px]  ml-1 absolute  -bottom-[6px] left-5">
                      {typeof errors.references === "string"
                        ? errors.references
                        : "At least one reference is required"}
                    </p>
                  )}
              </div>
            </div>
          )}
          {/* url links */}
          {values?.questionType === "mcq" && (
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
          )}
          {/* youtube links */}
          {values?.questionType === "descriptive" && (
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground block">
                Youtube Links
              </label>
              <div className="flex gap-2 w-full justify-between">
                <Input
                  type="text"
                  placeholder="Enter youtube link"
                  className="bg-background w-full"
                  value={youtubeLinkInput}
                  onChange={(e) => setYoutubeLinkInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddYoutubeLink();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="secondaryBg"
                  size="sm"
                  onClick={handleAddYoutubeLink}
                  disabled={!youtubeLinkInput.trim()}
                >
                  Add
                </Button>
              </div>
              <div className="relative">
                {values.ytLink && values.ytLink.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {values.ytLink.map((ytLink: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 px-3 py-1.5 bg-primary/20 rounded-[16px] border border-primary"
                      >
                        <a
                          href={
                            ytLink.startsWith("http")
                              ? ytLink
                              : `https://${ytLink}`
                          }
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline max-w-[200px] truncate"
                        >
                          {ytLink}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleRemoveYoutubeLink(index)}
                          className="text-gray-500 hover:text-red-500 transition-colors ml-1"
                        >
                          <MLPCloseIcon color="#EF4444" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                {touched.ytLink &&
                  errors.ytLink &&
                  (!values.ytLink || values.ytLink.length === 0) && (
                    <p className="text-red-500 !text-[11px]  ml-1 absolute  -bottom-[6px] left-5">
                      {typeof errors.ytLink === "string"
                        ? errors.ytLink
                        : "At least one youtube link is required"}
                    </p>
                  )}
              </div>
            </div>
          )}
        </div>
        <Button loading={processing} type="submit" className="w-full">
          {question?._id ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
};

export default CreateUpdateForm;

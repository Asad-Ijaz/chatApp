import { useFormik } from "formik";
import React, { useState, useEffect, useMemo } from "react";
import { descriptiveQuestionValidationSchema } from "../../../../lib/validations";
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
  const { folders, isLoading } = useTopics({ limit: 1000 });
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

  const [referenceInput, setReferenceInput] = useState("");
  const [youtubeLinkInput, setYoutubeLinkInput] = useState("");

  // Extract all topics from all folders into a flat array
  const topics = useMemo(() => {
    if (!folders || !Array.isArray(folders)) return [];
    const allTopics: any[] = [];
    folders.forEach((folder: any) => {
      if (Array.isArray(folder.topics)) {
        allTopics.push(...folder.topics);
      }
    });
    return allTopics;
  }, [folders]);

  // Find topic name based on topicId
  const topicName = useMemo(
    () => topics?.find((topic: any) => topic._id === topicId)?.name || "",
    [topics, topicId],
  );

  // Get initial topics - handle both array and single topic formats
  const getInitialTopics = useMemo(() => {
    const initialTopics: string[] = [];

    // Add topicId if it exists
    if (topicId) {
      initialTopics.push(topicId);
    }

    // Handle existing question topics
    if (questionMemo?.topic) {
      if (Array.isArray(questionMemo.topic)) {
        // If topic is an array, extract all IDs
        questionMemo.topic.forEach((t: any) => {
          const topicId = t?._id || t;
          if (topicId && !initialTopics.includes(topicId)) {
            initialTopics.push(topicId);
          }
        });
      } else {
        // If topic is a single object
        const existingTopicId = questionMemo.topic._id || questionMemo.topic;
        if (existingTopicId && !initialTopics.includes(existingTopicId)) {
          initialTopics.push(existingTopicId);
        }
      }
    }

    return initialTopics;
  }, [topicId, questionMemo]);

  const formik = useFormik({
    initialValues: {
      isMiscellaneous: questionMemo?.isMiscellaneous || false,
      uniqueId: questionMemo?.uniqueId || "",
      topic: getInitialTopics,
      questionText: questionMemo?.questionText || "",

      correctAnswer: questionMemo?.correctAnswer || "",
      // source: questionMemo?.source || "",
      mediaForQuestion: questionMemo?.mediaForQuestion || ([] as any[]),
      mediaForAnswer: questionMemo?.mediaForAnswer || ([] as any[]),
      references: questionMemo?.references || ([] as any[]),
      ytLink: questionMemo?.ytLink || ([] as any[]),
    },
    enableReinitialize: true,
    validationSchema: descriptiveQuestionValidationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: (data) => {
      console.log("Form data received:", data);
      const apiPayload: any = {
        // topicId: topicId,
        topic: Array.isArray(data.topic)
          ? data.topic
          : [data.topic].filter(Boolean),
        isMiscellaneous: data.isMiscellaneous,
        uniqueId: data.uniqueId,
        questionText: data.questionText,
        // questionType: "descriptive",
        correctAnswer: data.correctAnswer,
        mediaForQuestion: data.mediaForQuestion,
        mediaForAnswer: data.mediaForAnswer,
        references: data.references,
        ytLink: data.ytLink,
        // source: data.source,
      };
      console.log("API Payload being sent:", apiPayload);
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

  // Ensure questionType is always set to "descriptive"
  // useEffect(() => {
  //   if (!values.questionType || values.questionType !== "descriptive") {
  //     setFieldValue("questionType", "descriptive", false);
  //   }
  // }, [setFieldValue, values.questionType]);

  // Ensure topicId is included in topics array
  useEffect(() => {
    if (topicId) {
      const currentTopics = Array.isArray(values.topic) ? values.topic : [];
      if (!currentTopics.includes(topicId)) {
        setFieldValue("topic", [topicId, ...currentTopics], false);
      }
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
            <div className="!bg-[#FEB5DF] border border-primay w-full sm:w-auto    h-[28px] rounded-[20px] px-2 justify-center flex items-center gap-[8px]">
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
          {/* <MultiSelect
            label="Select Topic"
            singleSelect={false}
            closeOnSelect={false}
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
              isLoading ||
              !values.topic ||
              (Array.isArray(values.topic) && values.topic.length === 0)
                ? []
                : (() => {
                    const topicIds = Array.isArray(values.topic)
                      ? values.topic
                      : [values.topic].filter(Boolean);
                    return (
                      topics
                        ?.filter((topic: any) => topicIds.includes(topic._id))
                        .map((topic: any) => ({
                          name: topic.name,
                          _id: topic._id,
                        })) || []
                    );
                  })()
            }
            onSelect={(selectedList, selectedItem) => {
              // selectedList contains all currently selected items (including the newly selected one)
              console.log(
                "onSelect - selectedList:",
                selectedList,
                "selectedItem:",
                selectedItem
              );
              const selectedIds = selectedList
                .map((item: any) => item._id)
                .filter(Boolean);
              console.log("onSelect - selectedIds:", selectedIds);
              setFieldValue("topic", selectedIds);
              setFieldTouched("topic", true);
              setFieldError("topic", undefined);
            }}
            onRemove={(selectedList) => {
              const remainingIds = selectedList.map((item: any) => item._id);
              setFieldValue("topic", remainingIds);
              setFieldTouched("topic", true);
              validateField("topic");
            }}
            placeholder={"Select Topics"}
            error={
              touched.topic &&
              errors.topic &&
              (!values.topic ||
                (Array.isArray(values.topic) && values.topic.length === 0))
                ? (errors.topic as string)
                : undefined
            }
            touched={!!touched.topic}
          /> */}
          {/* <div>
            <Input
              type="text"
              label="Topic"
              value={isLoading ? "Loading..." : topicName || ""}
              className="!bg-background"
              readOnly
              disabled
            />
             Hidden input to bind topic field to Formik for validation  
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
              // Check if the value is just an empty Quill paragraph
              const isReallyEmpty =
                value === "<p><br></p>" ||
                value.trim() === "" ||
                value === "<p></p>";
              setFieldValue("questionText", isReallyEmpty ? "" : value);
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

          <div className="space-y-2 relative">
            <TextEditor
              label="Answer"
              placeholder="Enter answer"
              value={values.correctAnswer}
              name="correctAnswer"
              required={true} // Adding the asterisk for UI
              onChange={(value) => {
                // Check if the value is just an empty Quill paragraph
                const isReallyEmpty =
                  value === "<p><br></p>" ||
                  value.trim() === "" ||
                  value === "<p></p>";
                setFieldValue("correctAnswer", isReallyEmpty ? "" : value);
              }}
              onBlur={() => {
                setFieldTouched("correctAnswer", true);
              }}
              error={
                touched.correctAnswer && errors.correctAnswer
                  ? (errors.correctAnswer as string)
                  : undefined
              }
            />
          </div>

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
            {/* References */}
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
            {/* youtube links */}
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

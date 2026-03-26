"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormik } from "formik";
import React from "react";
import * as Yup from "yup";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import TextEditor from "../../../components/shared/textEditor";
import { cn } from "@/lib/utils";
import { MLPCloseIcon } from "@/components/shared/icons";
import BlogMediaRenderer from "@repo/ui/components/shared/blogMediaRenderer";

interface BlogFormProps {
  data?: any;
  onSubmit: (values: any) => void;
  processing?: boolean;
  buttonText?: string;
  onCancel?: () => void;
}

const BlogForm: React.FC<BlogFormProps> = ({
  data,
  onSubmit,
  processing,
  buttonText,
  onCancel,
}) => {
  const formik = useFormik({
    initialValues: {
      headline: data?.headline || "",
      title: data?.title || "",
      content: data?.content || "",
      coverImage: data?.coverImage || "",
      mediaType: "image",
      tags: data?.tags || [],
      tumours: data?.tumours || [],
    },
    validationSchema: Yup.object({
      headline: Yup.string().required("Headline is required"),
      title: Yup.string().required("Title is required"),
      content: Yup.string()
        .test("is-empty", "Content is required", (value) => {
          if (!value) return false;
          // Strip HTML tags and check if there's actual content
          const plainText = value.replace(/<[^>]*>/g, "").trim();
          return plainText.length > 0;
        })
        .required("Content is required"),
      coverImage: Yup.string()
        .url("Must be a valid URL")
        .test("is-media", function (value) {
          if (!value) return true;
          const lowerValue = value.toLowerCase();
          const commonExtensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".gif",
            ".webp",
            ".svg",
            ".avif",
            ".mp4",
            ".webm",
            ".ogg",
            ".mov",
            ".m4v",
            ".mkv",
            ".avi",
            ".wmv",
            ".flv",
            ".3gp",
          ];
          const urlPath = (lowerValue.split("?")[0] || "").split("#")[0] || "";

          if (
            lowerValue.includes("youtube.com") ||
            lowerValue.includes("youtu.be") ||
            lowerValue.includes("vimeo.com")
          )
            return true;

          const parts = urlPath.split("/");
          const lastSegment = parts[parts.length - 1] || "";

          if (lastSegment.includes(".")) {
            const ext = "." + (lastSegment.split(".").pop() || "");
            if (!commonExtensions.includes(ext)) {
              return this.createError({
                message: "Unsupported media format or typo in extension",
              });
            }
          }
          return true;
        })
        .test("is-type-match", function (value) {
          if (!value) return true;
          const { mediaType } = this.parent;
          const lowerValue = value.toLowerCase();
          const videoExtensions = [
            ".mp4",
            ".webm",
            ".ogg",
            ".mov",
            ".m4v",
            ".mkv",
            ".avi",
            ".wmv",
            ".flv",
            ".3gp",
          ];
          const urlPath = (lowerValue.split("?")[0] || "").split("#")[0] || "";

          const isVideoUrl =
            lowerValue.includes("youtube.com") ||
            lowerValue.includes("youtu.be") ||
            lowerValue.includes("vimeo.com") ||
            videoExtensions.some((ext) => urlPath.includes(ext));

          if (mediaType === "video" && !isVideoUrl) {
            return this.createError({
              message:
                "Selected type is Video, but this URL doesn't look like a video",
            });
          }
          if (mediaType === "image" && isVideoUrl) {
            return this.createError({
              message:
                "Selected type is Image, but this URL looks like a video link",
            });
          }
          return true;
        })
        .required("Image/Video Url is required"),
      tags: Yup.array()
        .min(1, "Minimum one tag is required")
        .required("Tags are required"),
      tumours: Yup.array()
        .min(1, "Minimum one topic is required")
        .required("Topics are required"),
    }),
    onSubmit: (values) => {
      if (mediaHasLoadingError) {
        formik.setFieldError(
          "coverImage",
          "This media URL is broken or unreachable. Please provide a working link.",
        );
        formik.setFieldTouched("coverImage", true);
        return;
      }
      const { mediaType, ...rest } = values;
      onSubmit(rest);
    },
    enableReinitialize: true,
  });

  const [tagInput, setTagInput] = React.useState("");
  const [topicInput, setTopicInput] = React.useState("");
  const [mediaHasLoadingError, setMediaHasLoadingError] = React.useState(false);

  // Sync mediaType with existing coverImage if it's a video
  React.useEffect(() => {
    if (data?.coverImage) {
      const url = data.coverImage.toLowerCase();
      const videoExts = [
        ".mp4",
        ".webm",
        ".ogg",
        ".mov",
        ".m4v",
        ".mkv",
        ".avi",
        ".wmv",
        ".flv",
        ".3gp",
      ];
      const isVideo =
        url.includes("youtube.com") ||
        url.includes("youtu.be") ||
        url.includes("vimeo.com") ||
        videoExts.some((ext) => (url.split("?")[0] || "").endsWith(ext));
      if (isVideo) {
        formik.setFieldValue("mediaType", "video");
      }
    }
  }, [data?.coverImage]);

  const handleDeleteTag = (i: number) => {
    const newTags = formik.values.tags.filter(
      (_: any, index: number) => index !== i,
    );
    formik.setFieldValue("tags", newTags);
  };

  const handleAddTag = (tag: any) => {
    const tagName = typeof tag === "string" ? tag : tag.text;
    if (tagName && !formik.values.tags.includes(tagName)) {
      formik.setFieldValue("tags", [...formik.values.tags, tagName]);
    }
    setTagInput("");
  };

  const handleManualAddTag = () => {
    if (tagInput.trim()) {
      handleAddTag(tagInput.trim());
    }
  };

  const handleDeleteTopic = (i: number) => {
    const newTopics = formik.values.tumours.filter(
      (_: any, index: number) => index !== i,
    );
    formik.setFieldValue("tumours", newTopics);
  };

  const handleAddTopic = (topic: any) => {
    const topicName = typeof topic === "string" ? topic : topic.text;
    if (topicName && !formik.values.tumours.includes(topicName)) {
      formik.setFieldValue("tumours", [...formik.values.tumours, topicName]);
    }
    setTopicInput("");
  };

  const handleManualAddTopic = () => {
    if (topicInput.trim()) {
      handleAddTopic(topicInput.trim());
    }
  };

  return (
    <form onSubmit={formik.handleSubmit} className="flex flex-col gap-8   ">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Input
            type="text"
            label={"Blog Title"}
            placeholder={"Enter a catchy title"}
            className="bg-background "
            error={
              formik.touched.title && formik.errors.title
                ? (formik.errors.title as string)
                : undefined
            }
            {...formik.getFieldProps("title")}
          />
        </div>
        <div className="space-y-4">
          <Input
            type="text"
            label={"Short Headline"}
            placeholder={"Enter a brief headline"}
            className="bg-background "
            error={
              formik.touched.headline && formik.errors.headline
                ? (formik.errors.headline as string)
                : undefined
            }
            {...formik.getFieldProps("headline")}
          />
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-semibold text-black">
          Cover Image/Video URL <span className="text-red-500">*</span>
        </p>
        <div className="flex w-full flex-1 gap-2 items-center">
          <Select
            value={formik.values.mediaType}
            onValueChange={(value: "image" | "video") => {
              formik.setFieldValue("mediaType", value);
              // Trigger validation for coverImage when mediaType changes
              setTimeout(() => formik.validateField("coverImage"), 0);
            }}
          >
            <SelectTrigger className="w-[120px] bg-background">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="image">Image</SelectItem>
              <SelectItem value="video">Video</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex-1 space-y-1">
            <Input
              type="url"
              placeholder="Enter media URL"
              className="bg-background w-full"
              value={formik.values.coverImage}
              onChange={(e) =>
                formik.setFieldValue("coverImage", e.target.value)
              }
              onBlur={() => formik.setFieldTouched("coverImage", true)}
              onKeyPress={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
            />
          </div>
        </div>
        {formik.touched.coverImage && formik.errors.coverImage && (
          <p className="text-red-500 text-xs mt-1 ml-1">
            {formik.errors.coverImage as string}
          </p>
        )}
        {formik.values.coverImage && (
          <div className="mt-2 relative h-60 w-full rounded-lg overflow-hidden border border-border">
            <BlogMediaRenderer
              url={formik.values.coverImage}
              type={formik.values.mediaType as "image" | "video"}
              alt="Preview"
              fill
              className="object-cover w-full h-full"
              onLoadingError={(err) => {
                setMediaHasLoadingError(!!err);
                if (err && !formik.errors.coverImage) {
                  formik.setFieldError(
                    "coverImage",
                    "The provided media link could not be loaded or is broken.",
                  );
                } else if (
                  !err &&
                  formik.errors.coverImage ===
                    "The provided media link could not be loaded or is broken."
                ) {
                  formik.setFieldError("coverImage", undefined);
                }
              }}
            />
          </div>
        )}
      </div>
      <div className="space-y-3">
        <p className="text-sm font-semibold text-black">
          Topics <span className="text-red-500">*</span>
        </p>
        <div className="flex gap-2 w-full justify-between">
          <Input
            type="text"
            placeholder="Enter a topic"
            className="bg-background w-full"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleManualAddTopic();
              }
            }}
          />
          <Button
            type="button"
            variant="secondaryBg"
            size="sm"
            onClick={handleManualAddTopic}
            disabled={!topicInput.trim()}
          >
            Add
          </Button>
        </div>
        <div className="relative">
          {formik.values.tumours.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {formik.values.tumours.map((topic: string, index: number) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-1.5 bg-primary/20 rounded-[16px] border border-primary"
                >
                  <span className="text-sm text-black">{topic}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTopic(index)}
                    className="text-gray-500 hover:text-red-500 transition-colors ml-1"
                  >
                    <MLPCloseIcon color="#EF4444" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {formik.touched.tumours && formik.errors.tumours && (
            <p className="text-red-500 text-xs mt-1 ml-1">
              {formik.errors.tumours as string}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-3">
        <p className="text-sm font-semibold text-black">
          Tags <span className="text-red-500">*</span>
        </p>
        <div className="flex gap-2 w-full justify-between">
          <Input
            type="text"
            placeholder="Enter a tag and press Enter..."
            className="bg-background w-full"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleManualAddTag();
              }
            }}
          />
          <Button
            type="button"
            variant="secondaryBg"
            size="sm"
            onClick={handleManualAddTag}
            disabled={!tagInput.trim()}
          >
            Add
          </Button>
        </div>
        <div className="relative">
          {formik.values.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {formik.values.tags.map((tag: string, index: number) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-1.5 bg-primary/20 rounded-[16px] border border-primary"
                >
                  <span className="text-sm text-black">{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTag(index)}
                    className="text-gray-500 hover:text-red-500 transition-colors ml-1"
                  >
                    <MLPCloseIcon color="#EF4444" />
                  </button>
                </div>
              ))}
            </div>
          )}
          {formik.touched.tags && formik.errors.tags && (
            <p className="text-red-500 text-xs mt-1 ml-1">
              {formik.errors.tags as string}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <TextEditor
          label="Detailed Content"
          placeholder="Start writing your blog content here..."
          value={formik.values.content}
          name="content"
          required={true}
          hideMedia={true}
          onChange={(value) => {
            formik.setFieldValue("content", value);
          }}
          onBlur={() => {
            formik.setFieldTouched("content", true);
          }}
          error={
            (formik.touched.content || formik.submitCount > 0) &&
            formik.errors.content
              ? (formik.errors.content as string)
              : undefined
          }
        />
      </div>

      <div className="flex flex-col-reverse md:flex-row justify-end gap-3 mt-6 border-t border-border pt-8">
        <Button variant="outline" onClick={onCancel} type="button">
          Discard
        </Button>
        <Button
          type="submit"
          loading={processing}
          disabled={!formik.isValid || processing}
        >
          {buttonText || (data?._id ? "Update Post" : "Publish Blog")}
        </Button>
      </div>
    </form>
  );
};

export default BlogForm;

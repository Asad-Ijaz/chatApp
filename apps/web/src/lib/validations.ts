import * as Yup from "yup";

// Login Form Validation Schema
export const loginValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

// Sign Up Form Validation Schema
export const signUpValidationSchema = Yup.object().shape({
  fullName: Yup.string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be less than 50 characters")
    .required("Name is required"),
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
  institution: Yup.string().nullable().optional(),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    // .matches(
    //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    //   'Password must contain uppercase, lowercase, and number'
    // )
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});

// Forgot Password Validation Schema
export const forgotPasswordValidationSchema = Yup.object().shape({
  email: Yup.string()
    .email("Please enter a valid email address")
    .required("Email is required"),
});

// Reset Password Validation Schema
export const resetPasswordValidationSchema = Yup.object().shape({
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    // .matches(
    //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    //   'Password must contain uppercase, lowercase, and number'
    // )
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
});

export const createTestValidationSchema = Yup.object().shape({
  sessionTitle: Yup.string()
    .required("Title is required")
    .min(3, "Title must be at least 3 characters")
    .max(100, "Title must be less than 100 characters"),
  numberOfQuestions: Yup.number()
    .required("Number field is required")
    .min(1, "Number must be at least 1")
    .integer("Number must be an integer"),
  // timeLimit: Yup.string()
  //   .required("Time is required")
  //   .oneOf(["10", "15", "20", "30"], "Please select a valid time"),
  topics: Yup.array()
    .of(Yup.string())
    .min(1, "At least one topic is required")
    .required("Topic selection is required"),
});
export const createExamValidationSchema = Yup.object().shape({
  sessionTitle: Yup.string()
    .required("Title is required")
    .min(3, "Title must be at least 3 characters"),
  paper: Yup.string()
    .required("Paper is required")
    .oneOf(["Paper 1", "Paper 2"], "Please select a valid paper"),
  extraTime: Yup.number().nullable().optional(),
});

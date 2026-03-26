import AuthController from "../../../../../src/controllers/authController";
import {
  APP_KEY,
  COOKIE_SECRET,
  DEFAULT_PUBLIC_REDIRECT,
  DEFAULT_SOCIAL_REDIRECT,
} from "../../../../../src/lib/const";
import { GLOBAL_CONST } from "../../../../../src/lib/const";
import { encryptData } from "../../../../../src/lib/utils";
import axios from "axios";
import { NextResponse } from "next/server";
import crypto from "crypto";
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } =
    process.env;

  try {
    // Step 1 — Exchange Code for Token
    const tokenResponse = await axios.post(
      "https://oauth2.googleapis.com/token",
      {
        code,
        client_id: GOOGLE_CLIENT_ID,
        client_secret: GOOGLE_CLIENT_SECRET,
        redirect_uri: GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code",
      },
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      }
    );

    const { access_token } = tokenResponse.data;

    // Step 2 — Get Google profile
    const googleUser = await axios.get(
      `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${access_token}`
    );

    const payload = {
      socialLoginProvider: GLOBAL_CONST.socialAccountTypes.GOOGLE,
      socialLoginId: googleUser.data.id,
      fullName: googleUser.data.name,
      email: googleUser.data.email,
    };

    // Step 3 — Call Backend Social Login
    const resData = await AuthController.socialLogin(payload);
    console.log("social login result:", resData);

    // Step 4 — If login FAILED
    if (!resData || !resData.data || !resData.data.accessToken) {
      console.log("Social login failed, redirecting to public page");
      return NextResponse.redirect(new URL(DEFAULT_PUBLIC_REDIRECT, req.url));
    }

    // Step 5 — SUCCESS → Set cookie and redirect
    const accessToken = resData.data.accessToken;

    // user data to store in cookie
    const userData = {
      name: googleUser.data.name,
      email: googleUser.data.email,
    };

    const encryptedData = encryptData(
      {
        user: userData,
        isAuthenticated: true,
        accessToken,
      },
      COOKIE_SECRET
    );

    const response = NextResponse.redirect(
      new URL(DEFAULT_SOCIAL_REDIRECT, req.url)
    );

    response.cookies.set(APP_KEY, encryptedData, {
      maxAge: 7 * 24 * 60 * 60,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      httpOnly: false,
      path: "/",
    });

    console.log("Google social login successful → redirecting");

    return response;
  } catch (err) {
    console.log("Google OAuth Error:", err);
    return NextResponse.redirect(new URL(DEFAULT_PUBLIC_REDIRECT, req.url));
  }
}

// export async function GET(req) {
//   const { searchParams } = new URL(req.url);
//   const code = searchParams.get("code");

//   const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI } =
//     process.env;

//   try {
//     // Exchange the code for tokens
//     const tokenResponse = await axios.post(
//       "https://oauth2.googleapis.com/token",
//       {
//         code,
//         client_id: GOOGLE_CLIENT_ID,
//         client_secret: GOOGLE_CLIENT_SECRET,
//         redirect_uri: GOOGLE_REDIRECT_URI,
//         grant_type: "authorization_code",
//       },
//       { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
//     );

//     const { access_token } = tokenResponse.data;
//     // Fetch the user profile using the access token
//     const userResponse = await axios.get(
//       `https://www.googleapis.com/oauth2/v1/userinfo?access_token=${access_token}`
//     );


//     try {
//       const payload = {
//         socialAccountType: GLOBAL_CONST.socialAccountTypes.GOOGLE,
//         socialAccountId: userResponse?.data?.id,
//         fullName: userResponse?.data?.name,
//         email: userResponse?.data?.email,

//       };
//       const resData = await AuthController.socialLogin({
//         socialLoginProvider: payload.socialAccountType,
//         socialLoginId: payload.socialAccountId,
//         fullName: payload.fullName,
//         email: payload.email,
//       });
//       console.log(resData, "resData in google callback");

//       if (!resData?.data) {

//         const accessToken = resData?.data?.accessToken || null;
//         const googleUserData = userResponse?.data || {};
//         const userName = googleUserData.name || googleUserData.given_name || null;
//         const userEmail = googleUserData.email || null;


//         // Create userData structure matching authHook.ts (lines 159-162)
//         const userData = {
//           name: userName,
//           email: userEmail,
//         };

//         // Encrypt and set cookie with same structure as AuthController.setSession()
//         const encryptedData = encryptData(
//           {
//             user: userData,
//             accessToken: accessToken,
//             isAuthenticated: true,
//           },
//           COOKIE_SECRET
//         );

//         // Redirect to dashboard after successful login
//         const baseUrl = new URL(req.url).origin;
//         const redirectUrl = `${baseUrl}/dashboard`;

//         const response = NextResponse.redirect(redirectUrl);
//         response.cookies.set(APP_KEY, encryptedData, {
//           maxAge: 7 * 24 * 60 * 60, // 7 days
//           sameSite: "lax",
//           secure: process.env.NODE_ENV === "production",
//           httpOnly: false,
//           path: "/", // Ensure cookie is available on all paths
//         });

//         console.log("Session cookie set, redirecting to dashboard");
//         return response;
//       }
//     } catch (err) {
//       console.log("Social Login Error", err);
//       return NextResponse.redirect(new URL(DEFAULT_PUBLIC_REDIRECT, req.url));
//     }
//   } catch (error) {
//     console.error("Google OAuth error:", error);
//     return NextResponse.redirect(new URL(DEFAULT_PUBLIC_REDIRECT, req.url));
//   }
// }

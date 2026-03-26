import React from "react";
import SignInView from "../../src/views/auth/sign-in";
import AuthLayout from "../../src/components/shared/Layout/authLayout";

const SignIn = () => {
  return (
    <AuthLayout gridClassWrapper="" inputCardClass=" ">
      <SignInView />
    </AuthLayout>
  );
};

export default SignIn;

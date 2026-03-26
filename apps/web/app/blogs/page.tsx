
import BlogsView from "../../src/views/publicSite/blogs";
import { Suspense } from "react";

const page = () => {
  return (
    <Suspense>
      <BlogsView />
    </Suspense>
  );
};

export default page;

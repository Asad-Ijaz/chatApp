"use client";
import { useParams } from "next/navigation";
import BlogCreateEditView from "../../../src/views/protected/blogs/blogCreateEditView";
import SingleBlogView from "../../../src/views/protected/blogs/singleBlogView";

const BlogDynamicPage = () => {
    const params = useParams();
    const slug = params?.slug as string;
    
    if (slug === 'create' || slug === 'update') {
        return <BlogCreateEditView key="manage-blog" />;
    }
    
    return <SingleBlogView key={`view-blog-${slug}`} />;
};

export default BlogDynamicPage;

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

const initialState: any = {
  singleBlog: {
    data: null,
    isDataLoaded: false,
  },
  blogs: {
    data: [],
    isDataLoaded: false,
    pagination: {},
    queryParams: {},
  },
};

export const blogSlice = createSlice({
  name: "blogSlice",
  initialState,
  reducers: {
    setBlogs: (state, { payload }: PayloadAction<any>) => {
      state.blogs.data = payload?.data || [];
      state.blogs.queryParams = payload?.queryParams || {};
      state.blogs.pagination = payload?.pagination || {};
      state.blogs.isDataLoaded = true;
    },
updateBlog:(state,{payload}:PayloadAction<any>)=>{
   console.log(payload,"payload in update blog");
    state.blogs.data = state.blogs.data.map((blog:any)=>{
      if(blog._id === payload._id){
        return payload;
      }
      return blog;
    })   
},
    addNewBlog: (state, { payload }: PayloadAction<any>) => {
      console.log(payload, "payload in add new blog");
      state.blogs.data.unshift(payload);
    },
    deleteBlog: (state, { payload }: PayloadAction<string>) => {
      // Delete blog from blogs array
      if (Array.isArray(state.blogs.data)) {
        state.blogs.data = state.blogs.data.filter(
          (blog: any) => blog._id !== payload && blog.id !== payload
        );
      }
    },
     clearBlogs: (state) => {
      state.blogs = initialState.blogs;
    },
    setSingleBlog: (state, { payload }: PayloadAction<any>) => {
      state.singleBlog.data = payload;
      state.singleBlog.isDataLoaded = true;
    },
    clearSingleBlog: (state) => {
      state.singleBlog = initialState.singleBlog;
    },
  },
});

export const {
  addNewBlog,
  deleteBlog,
  updateBlog,
  setSingleBlog,
  setBlogs,
  clearBlogs,
  clearSingleBlog,
} = blogSlice.actions;
export default blogSlice.reducer;

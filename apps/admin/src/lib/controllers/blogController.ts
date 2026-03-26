import DefaultController from "./defatultController";

class BlogController {
 
  static createBlog(data: any) {
    return DefaultController.post(`/api/admin/blog/create`, data);
  }
  
  static getBlogs(queryParams: any) {
    return DefaultController.get(
      `/api/admin/blog/find-all`,
      queryParams || {}
    );
  }
  static updateBlog(id: string, data: any) {
    return DefaultController.put(
      `/api/admin/blog/update/${id}`,
      data || {}
    );
  }
  static deleteBlog(id: string ) {
    return DefaultController.delete(
      `/api/admin/blog/delete/${id}`,
      
    );
  }
  
    static getBlogById(id: string) {
    return DefaultController.get(
      `/api/admin/blog/find/${id}`,
      
    );
  }
}

export default BlogController;

import DefaultController from "./defaultController";

class BlogController {
 
  static createBlog(data: any) {
    return DefaultController.post(`/api/admin/blog/create`, data);
  }
  
  static getBlogs(queryParams: any) {
    return DefaultController.get(
      `/api/public/blog/find-all`,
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
      `/api/public/blog/find/${id}`,
      
    );
  }
   static getTumour() {
    return DefaultController.get(
      `/api/public/blog/tumours`,
      {}
    );
  }
}

export default BlogController;

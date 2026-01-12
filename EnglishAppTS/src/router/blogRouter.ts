import { Router } from "express";
import { BlogController } from "../controller/blogController";
import { AuthController } from "../controller/authController";
import { uploadImage } from "../middlewares/uploadImage";

const blogRouter = Router();

// route blog
blogRouter.get("/get-all", BlogController.getAllBlogs);
blogRouter.get("/get-by-id/:id", BlogController.getBlogById);

// Protected routes - require authentication
blogRouter.use(AuthController.protect);

blogRouter.post(
  "/create",
  uploadImage.single("image"),
  BlogController.createBlog
);
blogRouter.patch(
  "/update/:id",
  uploadImage.single("image"),
  BlogController.updateBlog
);
blogRouter.patch("/delete/:id", BlogController.deleteBlog);

export default blogRouter;

import { createBrowserRouter } from "react-router-dom";
import PostTable from "../components/PostManager";
import Home from "../components/Home";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Home></Home>
    },
    {
        path: "/list-post",
        element: <PostTable></PostTable>
    }
])
import Table from "react-bootstrap/Table";
import Button from "react-bootstrap/Button";
import Badge from "react-bootstrap/Badge";
import Image from "react-bootstrap/Image";
import Form from "react-bootstrap/Form";
import Row from "react-bootstrap/Row";
import Col from "react-bootstrap/Col";
import { useEffect, useState } from "react";
import AddModal from "./AddModal";
import axios from "axios";
import ConfirmDeleteModal from "./ConfirmDeleteModal";

interface Post {
    id: number;
    title: string;
    image: string;
    date: string;
    status: boolean;
    content: string;
}
type StatusFilter = "all" | "published" | "draft";



export default function PostTable() {
    const [showModal, setShowModal] = useState(false);
    const [posts, setPosts] = useState<Post[]>([]);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
    const [editingPost, setEditingPost] = useState<Post | null>(null);
    // search + filter state
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");

    const getAllPost = async () => {
        try {
            const res = await axios.get<Post[]>("http://localhost:8080/posts");
            setPosts(res.data || []);
        } catch (err) {
            console.error("Lỗi lấy posts:", err);
        }
    };

    useEffect(() => {
        getAllPost();
    }, []);

    // hàm xoá (gọi khi confirm)
    const deletePost = async () => {
        if (selectedPostId === null) return;
        try {
            await axios.delete(`http://localhost:8080/posts/${selectedPostId}`);
            // cập nhật local state (optimistic)
            setPosts((prev) => prev.filter((p) => p.id !== selectedPostId));
        } catch (err) {
            console.error("Lỗi xoá bài viết:", err);
        } finally {
            setShowDeleteModal(false);
            setSelectedPostId(null);
        }
    };

    // bật/tắt trạng thái (chặn / mở)
    const handleToggleStatus = async (postId: number, currentStatus: boolean) => {
        try {
            await axios.patch(`http://localhost:8080/posts/${postId}`, { status: !currentStatus });
            // cập nhật local state nhanh
            setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, status: !currentStatus } : p)));
        } catch (err) {
            console.error("Lỗi cập nhật trạng thái:", err);
        }
    };

    // open edit modal
    const handleEdit = (post: Post) => {
        setEditingPost(post);
        setShowModal(true);
    };

    // compute filtered list
    const filteredPosts = posts.filter((p) => {
        // filter by search term (title or content)
        const q = searchTerm.trim().toLowerCase();
        const matchesSearch = !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q);

        // filter by status
        const matchesStatus =
            statusFilter === "all" ? true : statusFilter === "published" ? p.status === true : p.status === false;

        return matchesSearch && matchesStatus;
    });

    return (
        <div className="p-3">
            <Row className="mb-3 align-items-center">
                <Col md={4}>
                    <Form.Control
                        type="text"
                        placeholder="Nhập từ khóa tìm kiếm (tiêu đề hoặc nội dung)"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </Col>

                <Col md={3}>
                    <Form.Select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                    >
                        <option value="all">Tất cả</option>
                        <option value="published">Đã xuất bản</option>
                        <option value="draft">Bản nháp</option>
                    </Form.Select>
                </Col>

                <Col className="text-end">
                    <Button
                        variant="primary"
                        onClick={() => {
                            setEditingPost(null);
                            setShowModal(true);
                        }}
                    >
                        + Thêm mới bài viết
                    </Button>
                </Col>
            </Row>

            <Table striped bordered hover responsive>
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Tiêu đề</th>
                        <th>Hình ảnh</th>
                        <th>Ngày viết</th>
                        <th>Trạng thái</th>
                        <th>Chức năng</th>
                        <th>Nội Dung</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredPosts.map((post, index) => (
                        <tr key={post.id}>
                            <td>{index + 1}</td>
                            <td>{post.title}</td>
                            <td>
                                <Image src={post.image} roundedCircle width={40} height={40} />
                            </td>
                            <td>{post.date}</td>
                            <td>
                                <Badge bg={post.status ? "success" : "secondary"}>{post.status ? "Đã Xuất Bản" : "Bản Nháp"}</Badge>
                            </td>
                            <td>
                                <Button
                                    variant={post.status ? "warning" : "secondary"}
                                    size="sm"
                                    className="me-2"
                                    onClick={() => handleToggleStatus(post.id, post.status)}
                                >
                                    {post.status ? "Chặn" : "Mở"}
                                </Button>

                                <Button variant="info" size="sm" className="me-2" onClick={() => handleEdit(post)}>
                                    Sửa
                                </Button>

                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => {
                                        setSelectedPostId(post.id);
                                        setShowDeleteModal(true);
                                    }}
                                >
                                    Xóa
                                </Button>
                            </td>
                            <td style={{ maxWidth: 300, whiteSpace: "pre-wrap", overflowWrap: "break-word" }}>{post.content}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <AddModal
                show={showModal}
                onHide={() => {
                    setShowModal(false);
                    setEditingPost(null);
                }}
                onAddSuccess={getAllPost}
                editPost={editingPost || undefined}
            />

            <ConfirmDeleteModal show={showDeleteModal} onHide={() => setShowDeleteModal(false)} onConfirm={deletePost} />
        </div>
    );
}

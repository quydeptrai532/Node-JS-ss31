import { Modal, Button, Form } from "react-bootstrap";
import { useEffect, useState } from "react";
import axios from "axios";

interface Post {
    id?: number;
    title: string;
    image: string;
    content: string;
    date: string;
    status: boolean;
}

interface AddModalProps {
    show: boolean;
    onHide: () => void;
    onAddSuccess: () => void; // gọi lại getAllPost ở parent
    editPost?: Post | null;   // nếu có => modal ở chế độ edit
}

export default function AddModal({ show, onHide, onAddSuccess, editPost = null }: AddModalProps) {
    const [title, setTitle] = useState("");
    const [image, setImage] = useState("");
    const [content, setContent] = useState("");
    const [date, setDate] = useState<string>("");

    // populate fields khi editPost thay đổi
    useEffect(() => {
        if (editPost) {
            setTitle(editPost.title || "");
            setImage(editPost.image || "");
            setContent(editPost.content || "");
            setDate(editPost.date ? editPost.date.slice(0, 10) : "");
        } else {
            // nếu thêm mới, reset hoặc đặt ngày mặc định
            const today = new Date().toISOString().slice(0, 10);
            setTitle("");
            setImage("");
            setContent("");
            setDate(today);
        }
    }, [editPost, show]);

    const handlePublish = async () => {
        const payload: Post = {
            title,
            image,
            content,
            date,
            status: true, // khi publish thì true
        };

        try {
            if (editPost && editPost.id) {
                // chỉnh sửa
                await axios.put(`http://localhost:8080/posts/${editPost.id}`, payload);
            } else {
                // thêm mới
                await axios.post("http://localhost:8080/posts", payload);
            }

            onAddSuccess(); // reload danh sách ở parent
            onHide();       // đóng modal
        } catch (err) {
            console.error("Lỗi khi lưu bài viết:", err);
        }
    };

    return (
        <Modal show={show} onHide={onHide} size="lg">
            <Modal.Header closeButton>
                <Modal.Title>{editPost ? "Chỉnh sửa bài viết" : "Thêm mới bài viết"}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group className="mb-3">
                        <Form.Label>Tên bài viết</Form.Label>
                        <Form.Control value={title} onChange={(e) => setTitle(e.target.value)} />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Hình ảnh (URL)</Form.Label>
                        <Form.Control value={image} onChange={(e) => setImage(e.target.value)} />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Nội dung</Form.Label>
                        <Form.Control as="textarea" rows={5} value={content} onChange={(e) => setContent(e.target.value)} />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Ngày viết</Form.Label>
                        <Form.Control type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>
                    Đóng
                </Button>
                <Button variant="primary" onClick={handlePublish}>
                    {editPost ? "Lưu thay đổi" : "Xuất bản"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
}

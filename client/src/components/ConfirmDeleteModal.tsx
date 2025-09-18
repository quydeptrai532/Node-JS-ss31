import { Modal, Button } from "react-bootstrap";

interface ConfirmDeleteModalProps {
    show: boolean;
    onHide: () => void;
    onConfirm: () => void;
}

export default function ConfirmDeleteModal({ show, onHide, onConfirm }: ConfirmDeleteModalProps) {
    return (
        <Modal show={show} onHide={onHide} centered>
            <Modal.Header closeButton>
                <Modal.Title>Xác nhận xoá</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                Bạn có chắc chắn muốn xoá bài viết này không?
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>
                    Hủy
                </Button>
                <Button variant="danger" onClick={onConfirm}>
                    Xoá
                </Button>
            </Modal.Footer>
        </Modal>
    );
}

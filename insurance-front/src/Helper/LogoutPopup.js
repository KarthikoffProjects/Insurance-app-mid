import React, { useEffect } from 'react';
import { Modal } from 'react-bootstrap';

const LogoutPopup = ({ show, onClose}) => {
  useEffect(() => {
    if (show) {
      const timer = setTimeout(() => {
        onClose(); // Close the popup after 2 seconds
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [show, onClose]);

  return (
    <Modal show={show} onHide={onClose} centered backdrop="static" keyboard={false}>
      <Modal.Body className="text-center">
        <h5 className="text-danger">❌ You have logged out!Thankyou for choosing us!</h5>
      </Modal.Body>
    </Modal>
  );
};

export default LogoutPopup;

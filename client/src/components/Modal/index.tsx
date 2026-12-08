import React from "react";
import ReactDOM from "react-dom";
import Header from "../Header";
import { X } from "lucide-react";

type Props = {
    children: React.ReactNode;
    isOpen: boolean;
    onClose: () => void;
    name: string;
};

const Modal = ({ children, isOpen, onClose, name }: Props) => {
    if (!isOpen) return null;
    return ReactDOM.createPortal(
        <div className="bg-brand-900/60 fixed inset-0 z-50 flex h-full w-full items-center justify-center overflow-y-auto p-4">
            <div className="border-brand-900 bg-brand-200 max-h-[85vh] w-full max-w-2xl overflow-y-auto border p-4 shadow-[0_40px_120px_-60px_rgba(15,14,11,0.55)]">
                <Header
                    name={name}
                    buttonComponent={
                        <button
                            type="button"
                            aria-label="Close dialog"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-brand-500 bg-brand-300 text-brand-900 hover:bg-brand-900 hover:text-brand-100 transition-colors"
                            onClick={onClose}
                        >
                            <X size={18} />
                        </button>
                    }
                    isSmallText
                />
                {children}
            </div>
        </div>,
        document.body,
    );
};

export default Modal;

import { useState } from "react";
import {
    FaProjectDiagram,
    FaPlusCircle,
    FaSave,
    FaBars,
    FaTimes,
} from "react-icons/fa";

const Sidebar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [active, setActive] = useState("mindmap");

    const menuItems = [
        { key: "mindmap", label: "Sơ đồ tư duy", icon: <FaProjectDiagram /> },
        { key: "create", label: "Tạo sơ đồ", icon: <FaPlusCircle /> },
        { key: "saved", label: "Đã lưu", icon: <FaSave /> },
    ];

    const toggleSidebar = () => setIsOpen(!isOpen);

    return (
        <>
            {/* Hamburger */}
            <button
                onClick={toggleSidebar}
                className="fixed top-4 left-4 z-50 p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 lg:hidden"
            >
                {isOpen ? <FaTimes size={19} /> : <FaBars size={19} />}
            </button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={toggleSidebar}
                ></div>
            )}

            {/* Sidebar */}
            <div
                className={`
            fixed inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 
            shadow-sm min-h-screen flex flex-col transition-transform duration-300 ease-in-out
            ${isOpen ? "translate-x-0" : "-translate-x-full"} 
            lg:relative lg:translate-x-0 lg:transition-none
        `}
            >
                {/* Logo */}
                <div className="p-4 flex items-center justify-center mt-12 lg:mt-0">
                    <img
                        src={logo}
                        alt="Logo"
                        className="w-10 h-10 rounded-full mr-2"
                    />
                    <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">
                        MindMap App
                    </h1>
                </div>

                {/* Menu */}
                <nav className="flex-1 p-4 space-y-2">
                    {menuItems.map((item) => {
                        const isActive = active === item.key;
                        return (
                            <div
                                key={item.key}
                                onClick={() => {
                                    setActive(item.key);
                                    setIsOpen(false);
                                }}
                                className={`cursor-pointer flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                    isActive
                                        ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-bold"
                                        : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                                }`}
                            >
                                <span className="text-lg">{item.icon}</span>
                                <span>{item.label}</span>
                            </div>
                        );
                    })}
                </nav>
            </div>
        </>
    );
};

export default Sidebar;

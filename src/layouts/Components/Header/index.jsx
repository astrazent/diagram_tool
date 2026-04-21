import React from "react";
import {
    FaBell,
    FaExpand,
    FaMoon,
    FaSun,
    FaUserCircle,
    FaPhone,
    FaIdCard,
    FaUser,
} from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "~/redux/themeSlice";

const Header = () => {
    const { mode } = useSelector((state) => state.theme);
    const isDark = mode === "dark";

    const user = useSelector((state) => state.user);

    const dispatch = useDispatch();

    const handleToggleTheme = () => {
        dispatch(toggleTheme());
    };

    const toggleFullScreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    };

    return (
        <header className="h-16 bg-white border-b border-gray-200 shadow-sm dark:bg-gray-800 dark:border-gray-700 flex items-center justify-between px-6 transition-colors duration-200 sticky top-0 z-40">
            <h2 className="invisible lg:visible text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase">
                Hệ thống Quản lý Bất Động Sản
            </h2>

            <div className="flex items-center gap-4">
                <button
                    onClick={toggleFullScreen}
                    className="cursor-pointer p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-full transition"
                    title="Toàn màn hình"
                >
                    <FaExpand />
                </button>

                <button
                    onClick={handleToggleTheme}
                    className="cursor-pointer p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-full transition"
                    title="Chế độ Sáng/Tối"
                >
                    {isDark ? (
                        <FaSun className="text-yellow-400" />
                    ) : (
                        <FaMoon />
                    )}
                </button>

                <button
                    className="cursor-pointer p-2 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-full transition relative"
                    title="Thông báo"
                >
                    <FaBell />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                <div className="cursor-pointer relative group flex items-center gap-2 border-l border-gray-200 pl-4 ml-2 dark:border-gray-600 h-16">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                            {user.full_name || "User"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            @{user.username || "unknown"}
                        </p>
                    </div>

                    <div className="w-9 h-9 rounded-full overflow-hidden border border-gray-200 dark:border-gray-600 flex items-center justify-center bg-gray-100 dark:bg-gray-700">
                        {user.avatar_url ? (
                            <img
                                src={user.avatar_url}
                                alt="Avatar"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.style.display = "none";
                                    e.target.nextSibling.style.display =
                                        "block";
                                }}
                            />
                        ) : null}
                        <FaUserCircle
                            className={`text-3xl text-gray-400 ${user.avatar_url ? "hidden" : "block"}`}
                        />
                    </div>

                    <div className="absolute right-0 top-[95%] w-72 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform group-hover:translate-y-0 translate-y-2 z-50 cursor-default">
                        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
                                {user.avatar_url ? (
                                    <img
                                        src={user.avatar_url}
                                        alt="Avt"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <FaUserCircle className="w-full h-full text-gray-400" />
                                )}
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 dark:text-white text-base">
                                    {user.full_name}
                                </h3>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    @{user.username}
                                </p>
                                <span
                                    className={`text-[10px] px-2 py-0.5 rounded-full mt-1 inline-block font-semibold ${
                                        user.status === 1
                                            ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                                            : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                                    }`}
                                >
                                    {user.status === 1 ? "Active" : "Inactive"}
                                </span>
                            </div>
                        </div>

                        <div className="p-4 space-y-3">
                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                                <FaPhone className="text-gray-400" />
                                <span>{user.phone || "Chưa cập nhật SĐT"}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                                <FaIdCard className="text-gray-400" />
                                <span>
                                    {user.citizen_id || "Chưa cập nhật CCCD"}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                                <FaUser className="text-gray-400" />
                                <span>{user.role_name || "unknown"}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;

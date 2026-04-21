import Header from '~/layouts/Components/Header'
import Sidebar from '~/layouts/Components/Sidebar'
import React, { useRef } from 'react'
import ScrollToTop from '~/components/Shared/ScrollToTop'
const MainLayout = ({ children }) => {
    const mainRef = useRef(null)
    return (
        <div className="flex h-screen overflow-hidden bg-gray-100 dark:bg-gray-900">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Header />
                <main ref={mainRef} className="flex-1 overflow-x-hidden overflow-y-auto p-4 transition-colors duration-200">
                    {children}
                </main>
                <ScrollToTop scrollRef={mainRef} />
            </div>
        </div>
    )
}
export default MainLayout

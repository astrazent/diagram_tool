import { FaArrowUp } from 'react-icons/fa'

const ScrollToTop = ({ scrollRef }) => {
    const handleScroll = () => {
        scrollRef?.current?.scrollTo({
            top: 0,
            behavior: 'smooth',
        })
    }

    return (
        <button
            onClick={handleScroll}
            title="Scroll to top"
            className="
                fixed bottom-6 right-6 z-[9999]
                w-11 h-11
                flex items-center justify-center
                rounded-full

                bg-blue-500 text-white
                hover:bg-blue-600

                dark:bg-gray-700 dark:text-gray-200
                dark:hover:bg-gray-600

                shadow-lg dark:shadow-black/40
                transition-all duration-200
                hover:scale-110
                active:scale-95
                cursor-pointer
            "
        >
            <FaArrowUp className="text-sm" />
        </button>
    )
}

export default ScrollToTop

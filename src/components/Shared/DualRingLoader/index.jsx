const DualRingLoader = ({ fullScreen = false }) => {
    return (
        <div
            className={`
                fixed inset-0 z-50
                flex items-center justify-center
                ${fullScreen ? '' : 'absolute'}
                bg-white/60 dark:bg-gray-900/60
                backdrop-blur-sm
            `}
        >
            <div className="relative w-14 h-14">
                <div className="absolute inset-0 rounded-full border-4 border-blue-500/30" />
                <div className="absolute inset-0 rounded-full border-4 border-blue-600 border-t-transparent animate-spin" />
                <div className="absolute inset-2 rounded-full border-4 border-blue-400 border-b-transparent animate-spin [animation-direction:reverse]" />
            </div>
        </div>
    )
}

export default DualRingLoader

export default function Loading() {
    return (
        <div className="site-state min-h-screen flex items-center justify-center px-4">
            <div className="site-state-card text-center px-12 py-10">
                <div className="relative w-16 h-16 mx-auto mb-4">
                    <div className="w-16 h-16 rounded-full border-4 border-[#e7eedf] border-t-[#073d2d] animate-spin" />
                </div>
                <p className="text-brand-neutral-400 text-sm">Loading...</p>
            </div>
        </div>
    );
}

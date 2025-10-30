import React from 'react';

interface HistoryGalleryProps {
    images: string[];
    onImageClick: (base64: string) => void;
}

export const HistoryGallery: React.FC<HistoryGalleryProps> = ({ images, onImageClick }) => {
    if (images.length === 0) {
        return null; // Rendert nichts, wenn kein Verlauf vorhanden ist
    }

    return (
        <div className="mt-12">
            <h2 className="text-xl font-semibold border-b border-base-300 pb-2 mb-4 text-text-primary">
                Verlauf
            </h2>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {images.map((base64, index) => (
                    <div
                        key={index}
                        className="aspect-square bg-base-300 rounded-md overflow-hidden cursor-pointer group"
                        onClick={() => onImageClick(base64)}
                        title="Dieses Bild in der Hauptansicht anzeigen"
                    >
                        <img
                            src={`data:image/jpeg;base64,${base64}`}
                            alt={`Verlaufsbild ${index + 1}`}
                            className="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
                            loading="lazy"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

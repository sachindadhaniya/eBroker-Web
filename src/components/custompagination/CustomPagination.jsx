import React from 'react'

const CustomPagination = ({ totalSlides, currentSlide, goToSlide }) => {
    return (
        <div className="flex gap-3 items-center mt-5">
            {[...Array(totalSlides)].map((_, index) => (
                <button
                    type="button"
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`h-2 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
                        ${currentSlide === index
                            ? 'bg-primary w-5' // Active bullet
                            : 'bg-muted-foreground/30 hover:bg-muted-foreground/50 w-2' // Inactive bullet
                        }`}
                    aria-label={`Go to slide ${index + 1}`}
                />
            ))}
        </div>
    );
}

export default CustomPagination
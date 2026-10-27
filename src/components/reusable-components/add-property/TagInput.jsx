import { useState } from 'react'
import { FaTimes } from 'react-icons/fa'
import { useTranslation } from '@/components/context/TranslationContext'

// Custom Tag Input Component
const TagInput = ({ tags, setTags, maxTags, name, setData, placeholder, showHelper = false }) => {
    const t = useTranslation()
    const [inputValue, setInputValue] = useState('')
    const [error, setError] = useState('')

    const commitTag = () => {
        const newTag = inputValue.trim()
        if (newTag === '') return

        // Check if tag already exists (case insensitive)
        if (tags.some(tag => tag.toLowerCase() === newTag.toLowerCase())) {
            setError(t("tagAlreadyExists") || "Tag already exists")
            return
        }

        if (maxTags && tags.length >= maxTags) {
            return
        }

        const newTags = [...tags, newTag]
        setTags(newTags)
        setInputValue('')
        setError('')

        // Pass updated tags to parent component
        if (setData) {
            setData(newTags.join(','), name)
        }
    }

    const handleKeyDown = (e) => {
        // Create a tag when Tab, Enter or Comma is pressed
        if ((e.key === 'Tab' || e.key === 'Enter' || e.key === ',') && inputValue.trim() !== '') {
            e.preventDefault()
            commitTag()
        } else if (e.key === 'Backspace' && inputValue === '' && tags.length > 0) {
            // Remove the last tag when backspace is pressed and input is empty
            const newTags = [...tags]
            newTags.pop()
            setTags(newTags)
            setError('')

            // Pass updated tags to parent component
            if (setData) {
                setData(newTags.join(','), name)
            }
        }
    }

    const handleInputChange = (e) => {
        setInputValue(e.target.value)
        setError('') // Clear error when input changes
    }

    const handleRemoveTag = (tagToRemove) => {
        const newTags = tags.filter(tag => tag !== tagToRemove)
        setTags(newTags)
        setError('')

        // Pass updated tags to parent component
        if (setData) {
            setData(newTags.join(','), name)
        }
    }

    return (
        <div className="flex flex-col gap-1 w-full">
            <div className="w-full flex flex-wrap items-center gap-2 p-2.5 px-4 primaryBackgroundBg border newBorderColor rounded-lg min-h-[48px] focus-within:primaryBorderColor transition-colors">
                {tags.map((tag, index) => (
                    <div key={index} className="flex items-center gap-1.5 primaryBgLight12 primaryColor px-2.5 py-1 rounded-md text-sm font-medium">
                        <span>{tag}</span>
                        <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="primaryColor/70 hover:primaryColor focus:outline-none cursor-pointer"
                        >
                            <FaTimes size={10} />
                        </button>
                    </div>
                ))}
                <input
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onBlur={commitTag}
                    placeholder={tags.length === 0 ? (placeholder || t("typeAndPressEnter")) : ""}
                    className="flex-grow bg-transparent border-0 focus:outline-none focus:ring-0 shadow-none text-base md:text-base brandColor placeholder:leadColor placeholder:text-base min-w-[120px] py-1"
                />
            </div>
            {error && (
                <p className="redColor text-xs mt-0.5">{error}</p>
            )}
            {maxTags && tags.length >= maxTags && (
                <p className="redColor text-xs mt-0.5">
                    {t("maximumOf")} {maxTags} {t("tagsReached")}
                </p>
            )}
            {showHelper && (
                <p className="text-xs leadColor mt-0.5">
                    {t("typeAndPressEnter")}
                </p>
            )}
        </div>
    )
}

export default TagInput
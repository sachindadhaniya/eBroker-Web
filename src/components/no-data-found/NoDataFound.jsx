"use client"
import React from 'react'
import { useTranslation } from '../context/TranslationContext'
import { useSelector } from 'react-redux'
import NoDataFoundPlaceholder from '../reusable-components/icons/NoDataFoundPlaceholder'

const NoDataFound = ({ title, description }) => {
    const t = useTranslation()
    const webSettings = useSelector((state) => state.WebSetting?.data);
    return (
        <div className="flex flex-col items-center justify-center my-16 gap-4 min-h-[50vh] px-4">
            <NoDataFoundPlaceholder color={webSettings?.system_color} width={200} height={200} />
            <div className="flex flex-col items-center justify-center gap-1.5 text-center">
                <h3 className="text-primary text-lg md:text-2xl font-semibold">{title || t("noDataFound")}</h3>
                <span className='text-center text-sm md:text-base font-normal text-muted-foreground max-w-md'>{description || t("noDataFoundMessage")}</span>
            </div>
        </div>
    )
}

export default NoDataFound
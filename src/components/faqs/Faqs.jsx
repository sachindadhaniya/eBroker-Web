import FaqItem from './FaqItem'
import { useTranslation } from '../context/TranslationContext'
import {
    Accordion,
} from "@/components/ui/accordion"
import CustomLink from '../context/CustomLink'
import { MdArrowForward } from 'react-icons/md'
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';


const Faqs = ({ translated_title, title, faqs }) => {
    const t = useTranslation()
    const isRtl = useSSRSafeIsRTL()


    return (
        <section className='cardBg'>
            <div className='container mx-auto px-4 py-5 md:py-10 lg:py-[60px]'>
                <div className='grid grid-cols-1 lg:grid-cols-12 gap-8'>
                    <div className='flex flex-col col-span-6 gap-8'>
                        <h2 className='text-xl md:text-2xl lg:text-3xl font-bold col-span-6 text-left rtl:text-right'>{translated_title || title}</h2>
                        <p className='col-span-6 secondryTextColor text-left rtl:text-right'>{t("faqDescription")}</p>
                        <CustomLink href={"/faqs"} className="w-fit px-3.5 py-2 sm:px-4 sm:py-2.5 lg:px-4 lg:py-3 rounded-md border brandBorder brandColor hover:brandBg hover:border-transparent hover:text-white transition-all duration-300 flex items-center gap-2 text-sm sm:text-base font-medium">
                            {t("readMoreFAQs")}
                            <MdArrowForward className={`${isRtl ? "rotate-180" : ""}`} />
                        </CustomLink>
                    </div>
                    <div className='col-span-6'>
                        <Accordion type="single" collapsible className="w-full">
                            <div className='flex flex-col gap-4'>
                                {faqs?.map((faq, index) => {
                                    return (
                                        <div key={faq?.id}>
                                            <FaqItem faq={faq} value={`item-${index}`} />
                                        </div>
                                    )
                                })}
                            </div>
                        </Accordion>
                    </div>
                </div>

            </div>
        </section>
    )
}

export default Faqs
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
        <section className='bg-card text-card-foreground'>
            <div className='container mx-auto px-4 py-5 md:py-10 lg:py-[60px]'>
                <div className='grid grid-cols-1 lg:grid-cols-12 gap-8'>
                    <div className='flex flex-col lg:col-span-6 gap-6'>
                        <h2 className='text-xl md:text-2xl lg:text-3xl font-bold text-foreground text-start'>{translated_title || title}</h2>
                        <p className='text-muted-foreground text-start leading-relaxed'>{t("faqDescription")}</p>
                        <CustomLink
                            href={"/faqs"}
                            className="w-fit px-4 py-2.5 lg:px-5 lg:py-3 rounded-xl border border-primary/40 bg-transparent text-primary hover:bg-primary hover:border-primary hover:text-primary-foreground transition-all duration-300 flex items-center gap-2 text-sm sm:text-base font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("readMoreFAQs")}
                            <MdArrowForward className="rtl:rotate-180" />
                        </CustomLink>
                    </div>
                    <div className='lg:col-span-6'>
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
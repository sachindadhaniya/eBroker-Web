import { useSelector } from 'react-redux';
import { useTranslation } from '../context/TranslationContext'
import SomethingWentWrongPlaceholder from '../reusable-components/icons/SomethingWentWrongPlaceholder'

const SomethingWentWrong = () => {
  const t = useTranslation();
  const webSettings = useSelector((state) => state?.WebSetting?.data);

  return (
    <div className='flex flex-col items-center justify-center min-h-screen bg-background px-4 py-12'>
      <div className='flex flex-col items-center justify-center gap-4 text-center rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-card max-w-lg w-full'>
        <SomethingWentWrongPlaceholder
          color={webSettings?.system_color}
          className='w-[200px] h-[200px] md:w-[280px] md:h-[280px] xl:w-[340px] xl:h-[340px]'
        />
        <h1 className='text-2xl font-bold text-foreground'>{t("somethingWentWrong")}</h1>
        <p className='text-sm sm:text-base text-muted-foreground'>{t("pleaseTryAgainLater")}</p>
      </div>
    </div>
  )
}

export default SomethingWentWrong
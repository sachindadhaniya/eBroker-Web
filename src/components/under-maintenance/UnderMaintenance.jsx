import { useTranslation } from '../context/TranslationContext';
import UnderMaintenancePlaceholder from '../reusable-components/icons/UnderMaintenancePlaceholder';
import { useSelector } from 'react-redux';

const UnderMaintenance = () => {
    const t = useTranslation();
    const webSettings = useSelector((state) => state.WebSetting?.data);
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-background px-4 py-12">
            <div className="flex flex-col gap-6 text-center items-center justify-center rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-card max-w-2xl w-full">
                <div>
                    <UnderMaintenancePlaceholder
                        color={webSettings?.system_color}
                        className={"w-[220px] h-[220px] md:w-[320px] md:h-[320px] lg:w-[380px] lg:h-[380px]"}
                    />
                </div>
                <div className="flex flex-col items-center justify-center gap-2">
                    <h3 className='text-2xl font-bold text-primary'>{t("underMaintenance")}</h3>
                    <span className='text-base text-muted-foreground'>{t("pleaseTryAgain")}</span>
                </div>
            </div>
        </div>
    );
};

export default UnderMaintenance;
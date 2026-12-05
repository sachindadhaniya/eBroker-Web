import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { useTranslation } from '../context/TranslationContext';

const RecentAppointments = ({
  appointmentData = [],
  selectedTimeframe,
  currentPage = 1,
  onPageChange,
  isLoading = false
}) => {
  const t = useTranslation();
  const itemsPerPage = 5;

  // Current appointments: use appointmentData directly if it's an array, otherwise pull from the selectedTimeframe key
  const currentAppointments = Array.isArray(appointmentData) ? appointmentData : appointmentData[selectedTimeframe];
  const totalPages = Math.ceil(currentAppointments?.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentPageAppointments = currentAppointments?.slice(startIndex, endIndex);

  const handlePreviousPage = () => {
    if (currentPage > 1 && onPageChange) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages && onPageChange) {
      onPageChange(currentPage + 1);
    }
  };

  const handlePageClick = (pageNum) => {
    if (onPageChange) {
      onPageChange(pageNum);
    }
  };

  // Show loading skeleton for table content
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col p-6 animate-pulse">
        <div className="flex-1 overflow-hidden overflow-x-auto">
          <div className="w-full">
            {/* Table Header Skeleton */}
            <div className="flex mb-4">
              <div className="flex-1 h-10 bg-muted rounded-lg me-2"></div>
              <div className="flex-1 h-10 bg-muted rounded-lg me-2"></div>
              <div className="flex-1 h-10 bg-muted rounded-lg me-2"></div>
              <div className="flex-1 h-10 bg-muted rounded-lg"></div>
            </div>
            {/* Table Rows Skeleton */}
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="flex items-center mb-3 p-3">
                <div className="flex items-center gap-3 w-full">
                  <div className="w-12 h-12 bg-muted rounded-xl flex-shrink-0"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-3 bg-muted rounded w-3/4"></div>
                  </div>
                  <div className="flex-1 h-4 bg-muted rounded"></div>
                  <div className="flex-1 h-4 bg-muted rounded"></div>
                  <div className="flex-1 h-4 bg-muted rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Show no data message if no appointments
  if (!currentAppointments || currentAppointments.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="text-center text-muted-foreground">
          <p className="text-lg font-medium text-foreground">{t('noDataAvailable')}</p>
          <p className="text-sm">{t('noAppointmentsFound')}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex-1 flex flex-col p-6">
      <div className="flex-1 overflow-hidden overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className='mb-4'>
              <th className="text-start py-3 px-4 font-medium text-sm text-foreground first:rounded-s-xl last:rounded-e-xl bg-muted/60">{t('property')}</th>
              <th className="text-start py-3 px-4 font-medium text-sm text-foreground bg-muted/60">{t('date')}</th>
              <th className="text-start py-3 px-4 font-medium text-sm text-foreground bg-muted/60">{t('time')}</th>
              <th className="text-start py-3 px-4 font-medium text-sm text-foreground first:rounded-s-xl last:rounded-e-xl bg-muted/60">{t('meetingType')}</th>
            </tr>
          </thead>
          <tbody>
            {currentPageAppointments?.map((appointment) => {
              const propertyTitle = appointment.property?.translated_title ? appointment.property?.translated_title : appointment.property?.title;
              return (
                <tr key={appointment.id} className="border-b border-border last:border-none hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-muted rounded-xl flex-shrink-0 overflow-hidden">
                        <ImageWithPlaceholder
                          src={appointment.property?.title_image}
                          alt={propertyTitle}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-foreground text-sm truncate">
                          {propertyTitle}
                        </div>
                        <div className="text-muted-foreground text-xs truncate">
                          {appointment.agent?.name}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-foreground/80">
                    {appointment.date}
                  </td>
                  <td className="py-3 px-4 text-sm text-foreground/80">
                    {(() => {
                      // Convert 24-hour format to 12-hour format
                      const formatTime = (timeString) => {
                        const [hours, minutes] = timeString.split(':');
                        const hour = parseInt(hours);
                        const ampm = hour >= 12 ? 'PM' : 'AM';
                        const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                        return `${displayHour}:${minutes} ${ampm}`;
                      };

                      return `${formatTime(appointment?.start_at)} - ${formatTime(appointment?.end_at)}`;
                    })()}
                  </td>
                  <td className="py-3 px-4 text-sm text-foreground/80 capitalize">
                    {t(appointment?.meeting_type)}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
        <div className="text-sm text-muted-foreground">
          {t('showing')} {startIndex + 1} {t('to')} {Math.min(endIndex, currentAppointments?.length)} {t('of')} {currentAppointments?.length} {t('entries')}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
            className="p-2 rounded-lg hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FaChevronLeft className="w-4 h-4 text-muted-foreground rtl:rotate-180" />
          </button>

          {/* Show all page numbers */}
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              onClick={() => handlePageClick(pageNum)}
              className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${currentPage === pageNum
                ? 'bg-foreground text-background'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
                }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="p-2 rounded-lg hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FaChevronRight className="w-4 h-4 text-muted-foreground rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecentAppointments;

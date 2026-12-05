import React from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { useTranslation } from '../context/TranslationContext'

/**
 * AgentBlockModal component for blocking a user
 * 
 * @param {Object} param0 - Component props
 * @param {boolean} param0.isOpen - Whether the modal is open
 * @param {Function} param0.onClose - Handler function when modal is closed
 * @param {Function} param0.onConfirm - Handler function when block is confirmed
 * @param {string} param0.reason - Reason for blocking the user
 * @param {Function} param0.setReason - Function to set the reason for blocking
 * @param {Object} param0.activeChat - Active chat/user information
 * @returns {JSX.Element} - AgentBlockModal component
 */
const AgentBlockModal = ({
    isOpen,
    onClose,
    onConfirm,
    reason,
    setReason,
    activeChat,
}) => {
    const t = useTranslation();
    return (
        <Dialog
            open={isOpen}
            onOpenChange={onClose}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        <h2>{t('areYouSureBlock')}</h2>
                        <div className='text-sm mt-4'>
                            {t('blockUserConfirmation')}
                        </div>
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        {t('blockUserConfirmation')}
                    </DialogDescription>

                    <div className='flex flex-col gap-4 mt-6'>
                        <textarea
                            className="w-full p-3 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                            placeholder={`${t('reason')} ${t('optional')}`}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={4}
                        />
                        <div className='flex justify-end gap-2'>
                            <button
                                className="px-4 py-2 bg-muted text-foreground border border-border rounded-xl hover:bg-muted/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={onClose}
                            >
                                {t('cancel')}
                            </button>
                            <button
                                className="px-4 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => {
                                    onConfirm(activeChat);
                                    setReason("");
                                    onClose();
                                }}
                            >
                                {t('ok')}
                            </button>
                        </div>
                    </div>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )
}

export default AgentBlockModal
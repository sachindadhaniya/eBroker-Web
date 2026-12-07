// Video.js
// import { t } from '@/utils/translation';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { PiPlayCircleThin } from 'react-icons/pi';
import { useTranslation } from '../context/TranslationContext';
import { resolveMediaUrl } from '@/utils/apiBase';

// See PropertyGallery.jsx's matching comment — react-player must stay client-only, it can't SSR synchronously.
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

const Video = (props) => {
    const t = useTranslation()
    const [playing, setPlaying] = useState(false);
    const [manualPause, setManualPause] = useState(false); // State to track manual pause
    const [seekPosition, setSeekPosition] = useState(0);
    const [showThumbnail, setShowThumbnail] = useState(true);

    const handleVideoReady = (state) => {
        setPlaying(state);
        setShowThumbnail(!state);
    };

    const handleSeek = (e) => {
        try {
            if (e && typeof e.playedSeconds === "number") {
                setSeekPosition(parseFloat(e.playedSeconds));
                // Avoid pausing the video when seeking
                if (!manualPause) {
                    setPlaying(true);
                }
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleSeekEnd = () => {
        setShowThumbnail(false);
    };

    const handlePause = () => {
        setManualPause(true); // Manually pause the video
        setShowThumbnail(true); // Reset showThumbnail to true
    };
    return (
        <div className='bg-card border border-border shadow-card flex flex-col rounded-2xl mb-7 overflow-hidden'>
            <div className="text-base font-bold p-5 text-foreground border-b border-border md:text-xl">
                {t("video")}
            </div>
            {!playing ?
                (
                    <div className='flex justify-center w-full h-[360px] sm:h-[460px] p-5'>
                        <div className='w-full bg-blend-darken videoBgContainer rounded-xl overflow-hidden'
                            style={{
                                backgroundImage: props.bgImageUrl ? `url(${resolveMediaUrl(props.bgImageUrl)})` : undefined,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center center',
                            }}
                        >
                            <div className='relative text-white flex justify-center items-center w-full h-full'>
                                <button
                                    type='button'
                                    onClick={() => setPlaying(true)}
                                    aria-label={t("video")}
                                    className='rounded-full transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                                >
                                    <PiPlayCircleThin size={80} className='videoPlayBtn' />
                                </button>
                            </div>
                        </div>
                    </div>
                ) :
                (
                    <ReactPlayer
                        className="!w-full !h-[500px]"
                        url={props.videoLink}
                        playing={playing}
                        controls={true}
                        onPlay={() => handleVideoReady(true)}
                        onPause={() => {
                            setManualPause(true); // Manually pause the video
                            handlePause();
                        }}
                        onEnded={() => setPlaying(false)}
                        onProgress={handleSeek}
                        onSeek={handleSeek}
                        onSeekEnd={handleSeekEnd}
                    />
                )
            }
        </div >
    );
};

export default Video;